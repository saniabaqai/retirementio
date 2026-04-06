#!/usr/bin/env bash
# I/O Data Governance Hook — pre-git-guard.sh
# Blocks secrets and warns on data files during git add/commit operations.
# Operates purely on command-string parsing — no git subcommands.
set -uo pipefail
# NOTE: -e intentionally omitted. Silent exit on pipe failure would skip
# enforcement and allow secrets through. We handle errors explicitly.

# Read JSON input from stdin
input=$(cat)

# Extract the command from the JSON input
command=$(echo "$input" | jq -r '.tool_input.command // empty' 2>/dev/null) || true

# Exit early if no command or jq failed
if [[ -z "$command" ]]; then
  exit 0
fi

# Trim leading whitespace
command="${command#"${command%%[![:space:]]*}"}"

# --- Severity constants (higher = more severe) ---
SEVERITY_NONE=0
SEVERITY_DATA=1
SEVERITY_BROAD=2
SEVERITY_SECRET=3

# --- Result tracking (most severe finding wins) ---
worst_severity=$SEVERITY_NONE
worst_result=""

record_finding() {
  local severity="$1"
  local result="$2"
  if (( severity > worst_severity )); then
    worst_severity=$severity
    worst_result="$result"
  fi
}

# --- Helper: check a single command segment ---
check_segment() {
  local segment="$1"

  # Trim whitespace
  segment="${segment#"${segment%%[![:space:]]*}"}"

  # --- Check git commit -m for inline secrets ---
  if [[ "$segment" =~ ^git[[:space:]]+commit[[:space:]] ]]; then
    # Extract commit message if -m flag is present
    local commit_msg=""
    if [[ "$segment" =~ -m[[:space:]]+[\"\']([^\"\']+)[\"\'] ]]; then
      commit_msg="${BASH_REMATCH[1]}"
    elif [[ "$segment" =~ -m[[:space:]]+([^[:space:]]+) ]]; then
      commit_msg="${BASH_REMATCH[1]}"
    fi
    if [[ -n "$commit_msg" ]]; then
      # Check for API key patterns in commit message
      if [[ "$commit_msg" =~ (sk-[a-zA-Z0-9]{20,}|ghp_[a-zA-Z0-9]{36,}|AKIA[A-Z0-9]{16}|xox[bpsa]-[a-zA-Z0-9-]+) ]]; then
        record_finding $SEVERITY_SECRET "SECRET:commit-message:Your commit message appears to contain an API key or token. Never include secrets in commit messages — they persist in git history forever."
      fi
    fi
    return 0
  fi

  # Only care about git add commands
  if [[ ! "$segment" =~ ^git[[:space:]]+add[[:space:]] ]]; then
    return 0
  fi

  # Extract args after "git add"
  local args="${segment#git add }"

  # --- Special case: git add -u (update tracked files only) ---
  # This only stages changes to already-tracked files, not new files.
  # Lower risk than git add . or git add -A, so passthrough.
  if [[ "$args" =~ (^|[[:space:]])(-u|--update)([[:space:]]|$) ]]; then
    return 0
  fi

  # Strip common flags: -A, -f, -n, -v, --all, --force, --verbose, --
  local files
  files=$(echo "$args" | sed -E 's/(^| )(-[AfnvpieN]+|--all|--force|--verbose|--dry-run|--intent-to-add|--refresh|--ignore-errors|--ignore-missing|--)( |$)/ /g' | xargs 2>/dev/null) || true

  # --- Special case: broad staging (git add . or git add -A) ---
  if [[ "$files" == "." ]] || [[ -z "$files" ]] || [[ "$args" =~ (^|[[:space:]])(-A|--all)([[:space:]]|$) ]]; then
    record_finding $SEVERITY_BROAD "BROAD_STAGING"
    return 0
  fi

  # Check each file path — scan ALL files, don't stop on first finding
  for file in $files; do
    local bname
    bname=$(basename "$file" 2>/dev/null) || continue
    local lowercase
    lowercase=$(echo "$bname" | tr '[:upper:]' '[:lower:]' 2>/dev/null) || continue

    # --- SECRET PATTERNS (hard block) ---

    # .env files (any variant)
    if [[ "$bname" =~ ^\.env($|\.) ]]; then
      record_finding $SEVERITY_SECRET "SECRET:$file:.env files contain secrets and must never be committed. Store secrets in a .env file and add it to .gitignore."
      continue
    fi

    # Certificate and key files
    if [[ "$lowercase" =~ \.(pem|key|p12|pfx)$ ]]; then
      record_finding $SEVERITY_SECRET "SECRET:$file:Certificate/key files must never be committed to GitHub. Store them securely and reference via environment variables."
      continue
    fi

    # Files with secret/credential/token in the name
    if [[ "$lowercase" =~ (secret|credential|token|password|private.?key) ]]; then
      record_finding $SEVERITY_SECRET "SECRET:$file:This filename suggests it contains sensitive data. Store secrets in a .env file and add .env to .gitignore."
      continue
    fi

    # --- DATA FILE PATTERNS (soft warn) ---

    # Data file extensions
    if [[ "$lowercase" =~ \.(xlsx|csv|tsv|parquet|sqlite|db|pptx|docx)$ ]]; then
      record_finding $SEVERITY_DATA "DATA:$file"
      continue
    fi

    # Files in data directories (including json in data dirs)
    # Allow .md files through — prose reports/agent outputs, not sensitive tabular data
    if [[ "$file" =~ ^(data|exports|reports|output|downloads)/ ]] && [[ ! "$lowercase" =~ \.md$ ]]; then
      record_finding $SEVERITY_DATA "DATA:$file"
      continue
    fi
  done

  return 0
}

# --- Split command on &&, ;, || and check each segment ---
while IFS= read -r segment; do
  [[ -z "$segment" ]] && continue
  check_segment "$segment"
done <<< "$(echo "$command" | sed -E 's/[[:space:]]*(&&|\|\||;)[[:space:]]*/\n/g')"

# --- No findings: passthrough ---
if (( worst_severity == SEVERITY_NONE )); then
  exit 0
fi

# --- SECRET found: hard block ---
if (( worst_severity == SEVERITY_SECRET )); then
  # Parse SECRET:filepath:message
  secret_file=$(echo "$worst_result" | cut -d: -f2)
  secret_msg=$(echo "$worst_result" | cut -d: -f3-)

  deny_message="BLOCKED: Cannot commit '${secret_file}' — ${secret_msg}

To fix this:
1. Add .env to your .gitignore:  echo '.env' >> .gitignore
2. Store secrets as environment variables in .env (never committed)
3. Reference them in code: Python: os.environ['KEY'], Node: process.env.KEY

Run /io-data-governance to set up your project with proper secret handling."

  jq -c -n --arg msg "$deny_message" '{
    hookSpecificOutput: {
      hookEventName: "PreToolUse",
      permissionDecision: "deny",
      message: $msg
    }
  }'
  exit 0
fi

# --- BROAD STAGING: hard block ---
if (( worst_severity == SEVERITY_BROAD )); then
  deny_message="BLOCKED: 'git add .' and 'git add -A' stage everything — including secrets and data files you may not intend to commit.

Instead, add files by name:
  git add file1.py file2.js

This ensures you only commit what you mean to. Run /io-data-governance if you need help setting up your project."

  jq -c -n --arg msg "$deny_message" '{
    hookSpecificOutput: {
      hookEventName: "PreToolUse",
      permissionDecision: "deny",
      message: $msg
    }
  }'
  exit 0
fi

# --- DATA file found: soft block ---
if (( worst_severity == SEVERITY_DATA )); then
  data_file=$(echo "$worst_result" | cut -d: -f2)

  deny_message="BLOCKED: '${data_file}' looks like a data file. GitHub lacks per-file permissions — everyone with repo access can see this data.

Recommendation: Store data files in Google Drive instead, where you can control who sees what.

If this is non-sensitive reference data (e.g., a small lookup table or config), stage it explicitly by name and confirm with the user before committing. Otherwise, run /io-data-governance to set up Google Drive storage."

  jq -c -n --arg msg "$deny_message" '{
    hookSpecificOutput: {
      hookEventName: "PreToolUse",
      permissionDecision: "deny",
      message: $msg
    }
  }'
  exit 0
fi

# Fallback: passthrough
exit 0
