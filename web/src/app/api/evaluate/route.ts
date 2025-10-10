import { NextResponse } from "next/server";
import type { Scores } from "@/lib/types";

const STOP_WORDS = new Set([
  "the",
  "is",
  "are",
  "a",
  "an",
  "of",
  "and",
  "to",
  "in",
  "on",
  "for",
  "with",
  "that",
  "this",
  "it",
  "as",
  "by",
  "be",
  "or",
]);

function clamp(n: number, min = 0, max = 5) {
  return Math.max(min, Math.min(max, n));
}

function extractKeywords(text: string): string[] {
  return Array.from(
    new Set(
      text
        .toLowerCase()
        .replace(/[^a-z0-9\s]/g, " ")
        .split(/\s+/)
        .filter((w) => w.length > 4 && !STOP_WORDS.has(w))
    )
  );
}

function computeRelevance(question: string, answer: string): number {
  const keywords = extractKeywords(question);
  if (keywords.length === 0) return 3;
  const al = answer.toLowerCase();
  let hit = 0;
  for (const k of keywords) if (al.includes(k)) hit += 1;
  return clamp((hit / keywords.length) * 5);
}

function computeFluency(answer: string): number {
  const words = answer.trim().split(/\s+/).filter(Boolean);
  const sentenceMatches = answer.match(/[.!?]+/g);
  const sentences = Math.max(1, sentenceMatches ? sentenceMatches.length : 1);
  const wordsPerSentence = words.length / sentences;
  const fillerCount = (answer.match(/\b(um|uh|like|you know|erm)\b/gi) || []).length;
  let score = 5 - Math.abs(wordsPerSentence - 16) / 4; // best around 16 words per sentence
  score -= Math.min(1, fillerCount / 5);
  return clamp(score);
}

function computeTone(answer: string): number {
  const a = answer.toLowerCase();
  const polite = (a.match(/\b(please|thank(s| you)|i would|i will|let\'s)\b/g) || []).length;
  const negative = (a.match(/\b(can\'t|cannot|don\'t|won\'t|never)\b/g) || []).length;
  const score = 3 + polite * 0.5 - negative * 0.5;
  return clamp(score);
}

function computeClarity(answer: string): number {
  const tokens = answer
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .split(/\s+/)
    .filter(Boolean);
  if (tokens.length === 0) return 2;
  const shortWords = tokens.filter((t) => t.length <= 7).length;
  const ratio = shortWords / tokens.length; // more short words generally improves clarity for speech
  const hasStructure = /\b(first|second|then|finally|because|therefore|for example)\b/i.test(answer);
  const score = ratio * 5 + (hasStructure ? 0.5 : 0);
  return clamp(score);
}

function generateFeedback(scores: Scores): string[] {
  const items: string[] = [];
  if (scores.relevance < 3.5)
    items.push("Address key terms from the question more directly.");
  if (scores.fluency < 3.5)
    items.push("Use shorter sentences and reduce filler words.");
  if (scores.tone < 3.5)
    items.push("Adopt a confident and courteous tone.");
  if (scores.clarity < 3.5)
    items.push("Structure your answer with signposts like ‘first’, ‘then’, ‘finally’. ");
  if (items.length === 0)
    items.push("Strong response — keep refining with examples and trade-offs.");
  return items;
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { questionText, answer } = body as {
      questionText: string;
      answer: string;
    };

    if (!answer || !questionText) {
      return NextResponse.json(
        { error: "Missing 'answer' or 'questionText'" },
        { status: 400 }
      );
    }

    const scores: Scores = {
      relevance: computeRelevance(questionText, answer),
      fluency: computeFluency(answer),
      tone: computeTone(answer),
      clarity: computeClarity(answer),
      overall: 0, // set below
    };
    scores.overall = clamp(
      (scores.relevance + scores.fluency + scores.tone + scores.clarity) / 4
    );

    const feedback = generateFeedback(scores);

    return NextResponse.json({ scores, feedback });
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }
}
