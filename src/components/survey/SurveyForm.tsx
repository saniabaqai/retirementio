"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import NpsScoreSelector from "./NpsScoreSelector";
import FeatureAreaDropdown from "./FeatureAreaDropdown";
import TeamRegionDropdown from "./TeamRegionDropdown";

export default function SurveyForm() {
  const router = useRouter();
  const [npsScore, setNpsScore] = useState<number | null>(null);
  const [featureArea, setFeatureArea] = useState("");
  const [teamRegion, setTeamRegion] = useState("");
  const [whatsWorking, setWhatsWorking] = useState("");
  const [needsImprovement, setNeedsImprovement] = useState("");
  const [respondentName, setRespondentName] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const canSubmit = npsScore !== null && featureArea && teamRegion && !submitting;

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
          feature_area: featureArea,
          team_region: teamRegion,
          whats_working: whatsWorking || undefined,
          needs_improvement: needsImprovement || undefined,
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

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <FeatureAreaDropdown value={featureArea} onChange={setFeatureArea} />
        <TeamRegionDropdown value={teamRegion} onChange={setTeamRegion} />
      </div>

      <div>
        <label
          htmlFor="whats-working"
          className="block text-sm font-medium text-gray-700 mb-1"
        >
          What&apos;s working well?
        </label>
        <textarea
          id="whats-working"
          value={whatsWorking}
          onChange={(e) => setWhatsWorking(e.target.value)}
          maxLength={2000}
          rows={3}
          placeholder="What do you like about the Retirement App?"
          className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-gray-900 placeholder-gray-400 focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
        />
      </div>

      <div>
        <label
          htmlFor="needs-improvement"
          className="block text-sm font-medium text-gray-700 mb-1"
        >
          What needs improvement?
        </label>
        <textarea
          id="needs-improvement"
          value={needsImprovement}
          onChange={(e) => setNeedsImprovement(e.target.value)}
          maxLength={2000}
          rows={3}
          placeholder="What would make the Retirement App better?"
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
