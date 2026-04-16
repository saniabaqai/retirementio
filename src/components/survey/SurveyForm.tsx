"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import NpsScoreSelector from "./NpsScoreSelector";
import TeamRegionDropdown from "./TeamRegionDropdown";

export default function SurveyForm() {
  const router = useRouter();
  const [npsScore, setNpsScore] = useState<number | null>(null);
  const [teamRegion, setTeamRegion] = useState("");
  const [managerFeedback, setManagerFeedback] = useState("");
  const [orgImprovement, setOrgImprovement] = useState("");
  const [respondentName, setRespondentName] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const canSubmit = npsScore !== null && teamRegion && !submitting;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!canSubmit) return;

    setSubmitting(true);
    setError("");

    try {
      const res = await fetch("/api/survey", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          nps_score: npsScore,
          team_region: teamRegion,
          manager_feedback: managerFeedback || undefined,
          org_improvement: orgImprovement || undefined,
          respondent_name: respondentName || undefined,
        }),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Failed to submit");
      }

      router.push("/survey/thank-you");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <NpsScoreSelector value={npsScore} onChange={setNpsScore} />

      <TeamRegionDropdown value={teamRegion} onChange={setTeamRegion} />

      <div>
        <label
          htmlFor="manager-feedback"
          className="block text-sm font-medium text-gray-700 mb-1"
        >
          How is your manager supporting you? Any feedback for them?
        </label>
        <textarea
          id="manager-feedback"
          value={managerFeedback}
          onChange={(e) => setManagerFeedback(e.target.value)}
          maxLength={2000}
          rows={4}
          placeholder="Share what your manager is doing well, how they could better support you, communication, coaching, etc."
          className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-gray-900 placeholder-gray-400 focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
        />
      </div>

      <div>
        <label
          htmlFor="org-improvement"
          className="block text-sm font-medium text-gray-700 mb-1"
        >
          What could the Retirement Org improve?
        </label>
        <textarea
          id="org-improvement"
          value={orgImprovement}
          onChange={(e) => setOrgImprovement(e.target.value)}
          maxLength={2000}
          rows={3}
          placeholder="Processes, tools, culture, resources, anything that would make the org better."
          className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-gray-900 placeholder-gray-400 focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
        />
      </div>

      <div>
        <label
          htmlFor="name"
          className="block text-sm font-medium text-gray-700 mb-1"
        >
          Name{" "}
          <span className="text-gray-400 font-normal">
            (optional — leave blank to stay anonymous)
          </span>
        </label>
        <input
          id="name"
          type="text"
          value={respondentName}
          onChange={(e) => setRespondentName(e.target.value)}
          placeholder="Your name"
          className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-gray-900 placeholder-gray-400 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
        />
      </div>

      {error && (
        <div className="rounded-lg bg-red-50 border border-red-200 p-3 text-sm text-red-700">
          {error}
        </div>
      )}

      <button
        type="submit"
        disabled={!canSubmit}
        className="w-full rounded-lg bg-blue-600 px-4 py-3 text-white font-medium hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors"
      >
        {submitting ? "Submitting..." : "Submit Feedback"}
      </button>
    </form>
  );
}
