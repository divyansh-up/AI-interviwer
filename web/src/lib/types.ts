export type Track = "frontend" | "dsa" | "ml";

export type Scores = {
  relevance: number;
  fluency: number;
  tone: number;
  clarity: number;
  overall: number;
};

export type Evaluation = {
  id: string;
  questionId: string;
  questionText: string;
  track: Track;
  answer: string;
  scores: Scores;
  feedback: string[];
  createdAt: string; // ISO string
};
