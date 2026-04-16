"use client";

import { useState, useEffect, useCallback } from "react";
import type { SurveyResponse, PaginatedResponses } from "@/lib/types";

interface VerbatimFeedProps {
  month: string;
  featureArea: string;
  teamRegion: string;
}

function getNpsBadgeColor(category: string): string {
  switch (category) {
    case "promoter":
      return "bg-green-100 text-green-700";
    case "passive":
      return "bg-yellow-100 text-yellow-700";
    case "detractor":
      return "bg-red-100 text-red-700";
    default:
      return "bg-gray-100 text-gray-700";
  }
}

export default function VerbatimFeed({
  month,
  featureArea,
  teamRegion,
}: VerbatimFeedProps) {
  const [responses, setResponses] = useState<SurveyResponse[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const limit = 10;

  const fetchResponses = useCallback(async () => {
    setLoading(true);
    const params = new URLSearchParams();
    if (month) params.set("month", month);
    if (featureArea) params.set("feature_area", featureArea);
    if (teamRegion) params.set("team_region", teamRegion);
    params.set("page", String(page));
    params.set("limit", String(limit));

    try {
      const res = await fetch(`/api/responses?${params}`);
      const data: PaginatedResponses = await res.json();
      setResponses(data.data);
      setTotal(data.total);
    } catch {
      console.error("Failed to fetch responses");
    } finally {
      setLoading(false);
    }
  }, [month, featureArea, teamRegion, page]);

  useEffect(() => {
    fetchResponses();
  }, [fetchResponses]);

  useEffect(() => {
    setPage(1);
  }, [month, featureArea, teamRegion]);

  const totalPages = Math.ceil(total / limit);

  return (
    <div className="bg-white rounded-xl border border-gray-200 p-6">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-sm font-medium text-gray-500">
          Verbatim Responses
        </h3>
        <span className="text-xs text-gray-400">{total} responses</span>
      </div>

      {loading ? (
        <p className="text-gray-400 text-sm py-8 text-center">Loading...</p>
      ) : responses.length === 0 ? (
        <p className="text-gray-400 text-sm py-8 text-center">
          No responses found
        </p>
      ) : (
        <>
          <div className="space-y-4">
            {responses.map((r) => (
              <div
                key={r.id}
                className="border border-gray-100 rounded-lg p-4"
              >
                <div className="flex items-center gap-2 mb-2 flex-wrap">
                  <span
                    className={`text-xs font-medium px-2 py-0.5 rounded-full ${getNpsBadgeColor(r.nps_category)}`}
                  >
                    {r.nps_score}/10
                  </span>
                  <span className="text-xs text-gray-400">
                    {r.feature_area}
                  </span>
                  <span className="text-xs text-gray-300">|</span>
                  <span className="text-xs text-gray-400">
                    {r.team_region}
                  </span>
                  {!r.is_anonymous && r.respondent_name && (
                    <>
                      <span className="text-xs text-gray-300">|</span>
                      <span className="text-xs text-gray-500">
                        {r.respondent_name}
                      </span>
                    </>
                  )}
                  <span className="text-xs text-gray-300 ml-auto">
                    {new Date(r.submitted_at).toLocaleDateString()}
                  </span>
                </div>
                {r.whats_working && (
                  <p className="text-sm text-gray-700 mb-1">
                    <span className="font-medium text-green-600">+</span>{" "}
                    {r.whats_working}
                  </p>
                )}
                {r.needs_improvement && (
                  <p className="text-sm text-gray-700">
                    <span className="font-medium text-red-500">-</span>{" "}
                    {r.needs_improvement}
                  </p>
                )}
              </div>
            ))}
          </div>

          {totalPages > 1 && (
            <div className="flex items-center justify-center gap-2 mt-4">
              <button
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={page === 1}
                className="px-3 py-1 text-sm rounded border border-gray-300 disabled:opacity-40"
              >
                Prev
              </button>
              <span className="text-sm text-gray-500">
                {page} / {totalPages}
              </span>
              <button
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                disabled={page === totalPages}
                className="px-3 py-1 text-sm rounded border border-gray-300 disabled:opacity-40"
              >
                Next
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
