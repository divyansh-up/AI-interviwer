"use client";

import { useEffect, useMemo, useState } from "react";
import type { Evaluation, Track } from "@/lib/types";

const STORAGE_KEY = "ai-interviewer:sessions";

export default function DashboardPage() {
  const [items, setItems] = useState<Evaluation[]>([]);
  const [track, setTrack] = useState<Track | "all">("all");

  useEffect(() => {
    const data = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
    setItems(data);
  }, []);

  const filtered = useMemo(
    () => items.filter((x) => (track === "all" ? true : x.track === track)),
    [items, track]
  );

  const averages = useMemo(() => {
    if (filtered.length === 0)
      return { relevance: 0, fluency: 0, tone: 0, clarity: 0, overall: 0 };
    const sum = filtered.reduce(
      (acc, it) => {
        acc.relevance += it.scores.relevance;
        acc.fluency += it.scores.fluency;
        acc.tone += it.scores.tone;
        acc.clarity += it.scores.clarity;
        acc.overall += it.scores.overall;
        return acc;
      },
      { relevance: 0, fluency: 0, tone: 0, clarity: 0, overall: 0 }
    );
    const n = filtered.length;
    return {
      relevance: sum.relevance / n,
      fluency: sum.fluency / n,
      tone: sum.tone / n,
      clarity: sum.clarity / n,
      overall: sum.overall / n,
    };
  }, [filtered]);

  const clear = () => {
    if (!confirm("Clear all saved sessions?")) return;
    localStorage.removeItem(STORAGE_KEY);
    setItems([]);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          <label className="text-sm">Track</label>
          <select
            className="border rounded-md p-2 text-sm bg-background"
            value={track}
            onChange={(e) => setTrack(e.target.value as Track | "all")}
          >
            <option value="all">All</option>
            <option value="frontend">Frontend</option>
            <option value="dsa">DSA</option>
            <option value="ml">ML</option>
          </select>
        </div>
        <button
          className="inline-flex items-center justify-center rounded-md border px-3 py-1.5 text-sm hover:bg-black/5 dark:hover:bg-white/10"
          onClick={clear}
        >
          Clear history
        </button>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <div className="rounded-lg border p-4 space-y-3">
          <div className="text-xs uppercase tracking-wide text-black/60 dark:text-white/60">
            Averages ({filtered.length} sessions)
          </div>
          <AvgBar label="Relevance" value={averages.relevance} />
          <AvgBar label="Fluency" value={averages.fluency} />
          <AvgBar label="Tone" value={averages.tone} />
          <AvgBar label="Clarity" value={averages.clarity} />
          <AvgBar label="Overall" value={averages.overall} />
        </div>

        <div className="rounded-lg border overflow-x-auto">
          <table className="min-w-full text-sm">
            <thead>
              <tr className="border-b">
                <th className="text-left p-2">Date</th>
                <th className="text-left p-2">Track</th>
                <th className="text-left p-2">Question</th>
                <th className="text-left p-2">Overall</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr>
                  <td className="p-2 text-black/60 dark:text-white/60" colSpan={4}>
                    No sessions yet.
                  </td>
                </tr>
              ) : (
                filtered
                  .slice()
                  .reverse()
                  .map((it) => (
                    <tr key={it.id} className="border-b align-top">
                      <td className="p-2 whitespace-nowrap">
                        {new Date(it.createdAt).toLocaleString()}
                      </td>
                      <td className="p-2 whitespace-nowrap">{it.track.toUpperCase()}</td>
                      <td className="p-2 max-w-md">
                        <div className="font-medium truncate" title={it.questionText}>
                          {it.questionText}
                        </div>
                        <div className="text-black/60 dark:text-white/60 truncate" title={it.answer}>
                          {it.answer}
                        </div>
                      </td>
                      <td className="p-2">
                        <div className="w-40">
                          <AvgBar label="" value={it.scores.overall} compact />
                        </div>
                      </td>
                    </tr>
                  ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

function AvgBar({ label, value, compact = false }: { label: string; value: number; compact?: boolean }) {
  return (
    <div className="space-y-1">
      {label && (
        <div className="flex items-center justify-between">
          <span>{label}</span>
          <span className="tabular-nums">{value.toFixed(1)} / 5</span>
        </div>
      )}
      <div className={`h-2 rounded bg-black/10 dark:bg-white/10 overflow-hidden ${label ? "" : "mt-2"}`}>
        <div
          className="h-full bg-black dark:bg-white"
          style={{ width: `${(value / 5) * 100}%` }}
        />
      </div>
      {!label && !compact && (
        <div className="text-right text-xs text-black/60 dark:text-white/60">
          {value.toFixed(1)} / 5
        </div>
      )}
    </div>
  );
}
