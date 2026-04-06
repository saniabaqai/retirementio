#!/usr/bin/env bash
# I/O Claude Base Setup Validator
# Run this to check your configuration is correct.

set -uo pipefail

echo "🔍 Checking I/O Claude Base setup..."
echo ""

errors=0
warnings=0

# Check 1: .env file exists
if [[ -f ".env" ]]; then
  echo "✅ .env file exists"
else
  echo "❌ .env file missing — run: cp .env.example .env"
  ((errors++))
fi

# Check 2: .env is in .gitignore
if grep -q "^.env$" .gitignore 2>/dev/null; then
  echo "✅ .env is in .gitignore"
else
  echo "❌ .env not in .gitignore — secrets could be committed!"
  ((errors++))
fi

# Check 3: .env is not tracked by git
if git ls-files --error-unmatch .env >/dev/null 2>&1; then
  echo "❌ .env is tracked by git — run: git rm --cached .env"
  ((errors++))
else
  echo "✅ .env is not tracked by git"
fi

# Check 4: Git remote points to Gusto org
remote_url=$(git remote get-url origin 2>/dev/null || echo "")
if [[ -z "$remote_url" ]]; then
  echo "⚠️  No git remote configured"
  ((warnings++))
elif [[ "$remote_url" == *"Gusto/"* ]] || [[ "$remote_url" == *"gusto/"* ]]; then
  echo "✅ Git remote points to Gusto org"
else
  echo "❌ Git remote points to: $remote_url"
  echo "   This should be Gusto/io-claude-base, not a personal repo!"
  echo "   Fix with: git remote set-url origin https://github.com/Gusto/io-claude-base.git"
  ((errors++))
fi

# Check 5: Google Drive folder configured
if [[ -f ".env" ]]; then
  gdrive_id=$(grep "^GDRIVE_DATA_FOLDER_ID=" .env 2>/dev/null | cut -d'=' -f2)
  if [[ -n "$gdrive_id" ]] && [[ "$gdrive_id" != "" ]]; then
    echo "✅ Google Drive folder configured"
  else
    echo "⚠️  Google Drive folder not configured — run /io-data-governance to set up"
    ((warnings++))
  fi
fi

# Summary
echo ""
if [[ $errors -eq 0 ]] && [[ $warnings -eq 0 ]]; then
  echo "🎉 All checks passed! You're ready to go."
elif [[ $errors -eq 0 ]]; then
  echo "⚠️  $warnings warning(s) — setup works but could be improved"
else
  echo "❌ $errors error(s), $warnings warning(s) — please fix before continuing"
  exit 1
fi
