"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { QUESTION_BANK } from "@/lib/questions";
import type { Evaluation, Scores, Track } from "@/lib/types";

const STORAGE_KEY = "ai-interviewer:sessions";

declare global {
  interface Window {
    webkitSpeechRecognition?: new () => SpeechRecognition;
    SpeechRecognition?: new () => SpeechRecognition;
  }
}

type RecognitionEvent = {
  resultIndex: number;
  results: ArrayLike<{ 0: { transcript: string } }>;
};

type SpeechRecognition = {
  lang: string;
  interimResults: boolean;
  continuous: boolean;
  start: () => void;
  stop: () => void;
  onresult: (event: RecognitionEvent) => void;
  onend: () => void;
};

function useSpeechRecognition() {
  const [available, setAvailable] = useState(false);
  const [listening, setListening] = useState(false);
  const [transcript, setTranscript] = useState("");
  const recognitionRef = useRef<SpeechRecognition | null>(null);

  useEffect(() => {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (SR) {
      setAvailable(true);
      const rec = new SR();
      rec.lang = "en-US";
      rec.interimResults = true;
      rec.continuous = true;
      rec.onresult = (e: RecognitionEvent) => {
        let text = "";
        for (let i = e.resultIndex; i < e.results.length; i++) {
          text += e.results[i][0].transcript;
        }
        setTranscript((prev) => (text.length > prev.length ? text : prev));
      };
      rec.onend = () => setListening(false);
      recognitionRef.current = rec;
    }
  }, []);

  const start = () => {
    if (!recognitionRef.current) return;
    setTranscript("");
    recognitionRef.current.start();
    setListening(true);
  };
  const stop = () => {
    recognitionRef.current?.stop();
    setListening(false);
  };

  return { available, listening, transcript, setTranscript, start, stop };
}

function speak(text: string) {
  if (typeof window === "undefined") return;
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.rate = 1;
  window.speechSynthesis.cancel();
  window.speechSynthesis.speak(utterance);
}

export default function InterviewPage() {
  const [track, setTrack] = useState<Track>("frontend");
  const [index, setIndex] = useState(0);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<{ scores: Scores; feedback: string[] } | null>(
    null
  );

  const { available, listening, transcript, setTranscript, start, stop } =
    useSpeechRecognition();

  const questions = useMemo(() => QUESTION_BANK[track], [track]);
  const question = questions[index];

  useEffect(() => {
    setIndex(0);
    setTranscript("");
    setResult(null);
  }, [track, setTranscript]);

  const finalize = async () => {
    if (!transcript.trim()) return;
    setLoading(true);
    try {
      const res = await fetch("/api/evaluate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ track, questionText: question.text, answer: transcript }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error || "Failed to evaluate");
      setResult(data);
      const entry: Evaluation = {
        id: `${Date.now()}`,
        questionId: question.id,
        questionText: question.text,
        track,
        answer: transcript,
        scores: data.scores,
        feedback: data.feedback,
        createdAt: new Date().toISOString(),
      };
      const existing = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
      existing.push(entry);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(existing));
    } catch (e) {
      console.error(e);
      alert("Evaluation failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const nextQuestion = () => {
    setResult(null);
    setTranscript("");
    stop();
    setIndex((i) => (i + 1) % questions.length);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          <label className="text-sm">Track</label>
          <select
            className="border rounded-md p-2 text-sm bg-background"
            value={track}
            onChange={(e) => setTrack(e.target.value as Track)}
          >
            <option value="frontend">Frontend</option>
            <option value="dsa">DSA</option>
            <option value="ml">ML</option>
          </select>
        </div>
        <div className="text-xs text-black/60 dark:text-white/60">
          STT: {available ? "Browser speech recognition available" : "Not available (use text input)"}
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <div className="space-y-4">
          <div className="rounded-lg border p-4 space-y-2">
            <div className="text-xs uppercase tracking-wide text-black/60 dark:text-white/60">
              Question
            </div>
            <div className="font-medium">{question.text}</div>
            <div className="flex items-center gap-2">
              <button
                className="inline-flex items-center justify-center rounded-md border px-3 py-1.5 text-sm hover:bg-black/5 dark:hover:bg-white/10"
                onClick={() => speak(question.text)}
              >
                Play question
              </button>
              <button
                className="inline-flex items-center justify-center rounded-md border px-3 py-1.5 text-sm hover:bg-black/5 dark:hover:bg-white/10"
                onClick={nextQuestion}
              >
                Next question
              </button>
            </div>
          </div>

          <div className="rounded-lg border p-4 space-y-2">
            <div className="text-xs uppercase tracking-wide text-black/60 dark:text-white/60">
              Answer (speech or text)
            </div>
            <div className="flex items-center gap-2">
              <button
                className="inline-flex items-center justify-center rounded-md px-3 py-1.5 text-sm text-white bg-black hover:bg-black/90 disabled:opacity-50"
                onClick={listening ? stop : start}
                disabled={!available}
              >
                {listening ? "Stop" : "Start"} listening
              </button>
              <button
                className="inline-flex items-center justify-center rounded-md border px-3 py-1.5 text-sm hover:bg-black/5 dark:hover:bg-white/10"
                onClick={() => setTranscript("")}
              >
                Clear
              </button>
            </div>
            <textarea
              className="w-full h-40 border rounded-md p-2 text-sm bg-background"
              placeholder={available ? "Live transcript will appear here (editable)..." : "Type your answer here..."}
              value={transcript}
              onChange={(e) => setTranscript(e.target.value)}
            />
            <div>
              <button
                className="inline-flex items-center justify-center rounded-md bg-black text-white px-4 py-2 text-sm font-medium hover:bg-black/90 disabled:opacity-50"
                onClick={finalize}
                disabled={loading || !transcript.trim()}
              >
                {loading ? "Evaluating..." : "Submit answer"}
              </button>
            </div>
          </div>
        </div>

        <div className="space-y-4">
          <div className="rounded-lg border p-4 space-y-4">
            <div className="text-xs uppercase tracking-wide text-black/60 dark:text-white/60">
              Feedback
            </div>
            {result ? (
              <div className="space-y-4">
                <ScoreBar label="Relevance" value={result.scores.relevance} />
                <ScoreBar label="Fluency" value={result.scores.fluency} />
                <ScoreBar label="Tone" value={result.scores.tone} />
                <ScoreBar label="Clarity" value={result.scores.clarity} />
                <ScoreBar label="Overall" value={result.scores.overall} />
                <ul className="list-disc pl-5 text-sm space-y-1">
                  {result.feedback.map((f, i) => (
                    <li key={i}>{f}</li>
                  ))}
                </ul>
                <div>
                  <Link
                    href="/dashboard"
                    className="inline-flex items-center justify-center rounded-md border px-3 py-1.5 text-sm hover:bg-black/5 dark:hover:bg-white/10"
                  >
                    View in dashboard
                  </Link>
                </div>
              </div>
            ) : (
              <div className="text-sm text-black/60 dark:text-white/60">
                Submit your answer to see feedback.
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function ScoreBar({ label, value }: { label: string; value: number }) {
  return (
    <div className="space-y-1">
      <div className="flex items-center justify-between text-sm">
        <span>{label}</span>
        <span className="tabular-nums">{value.toFixed(1)} / 5</span>
      </div>
      <div className="h-2 rounded bg-black/10 dark:bg-white/10 overflow-hidden">
        <div
          className="h-full bg-black dark:bg-white"
          style={{ width: `${(value / 5) * 100}%` }}
        />
      </div>
    </div>
  );
}
