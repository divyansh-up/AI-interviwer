import type { Track } from "./types";

export type Question = { id: string; text: string; track: Track };

export const QUESTION_BANK: Record<Track, Question[]> = {
  frontend: [
    {
      id: "fe-1",
      text:
        "Explain the JavaScript event loop and how it manages asynchronous tasks like promises and timers.",
      track: "frontend",
    },
    {
      id: "fe-2",
      text:
        "How would you optimize rendering of a large list in React? Discuss virtualization, memoization, and keying.",
      track: "frontend",
    },
    {
      id: "fe-3",
      text:
        "Describe how CSS specificity and the cascade work, and how you would debug a styling conflict.",
      track: "frontend",
    },
  ],
  dsa: [
    {
      id: "dsa-1",
      text:
        "Explain the time and space complexity of quicksort. When does it degrade and why?",
      track: "dsa",
    },
    {
      id: "dsa-2",
      text:
        "Describe how breadth-first search (BFS) works and its complexity. What are typical use cases?",
      track: "dsa",
    },
    {
      id: "dsa-3",
      text:
        "Design an LRU cache. Which data structures would you use and what are the operation complexities?",
      track: "dsa",
    },
  ],
  ml: [
    {
      id: "ml-1",
      text:
        "Explain the bias–variance tradeoff. How would you diagnose and mitigate high bias or high variance?",
      track: "ml",
    },
    {
      id: "ml-2",
      text:
        "Compare batch, stochastic, and mini-batch gradient descent. Discuss pros, cons, and convergence behavior.",
      track: "ml",
    },
    {
      id: "ml-3",
      text:
        "How would you handle class imbalance in a classification problem? Which metrics are most appropriate?",
      track: "ml",
    },
  ],
};
