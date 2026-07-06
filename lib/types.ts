export type Difficulty = "Easy" | "Medium" | "Hard";
export type ProblemStatus =
  | "Not Started"
  | "Attempted"
  | "Solved"
  | "Revisit"
  | "Mastered";
export type Importance = "Low" | "Medium" | "High";

export type CodeSnippet = {
  id: string;
  label: string;
  language: "Python" | "Java" | "TypeScript" | "JavaScript" | "C++";
  code: string;
};

export type RevisionEntry = {
  id: string;
  date: string;
  confidence: number;
  notes: string;
};

export type Problem = {
  id: string;
  title: string;
  platform: "LeetCode" | "Custom";
  problemUrl: string;
  difficulty: Difficulty;
  status: ProblemStatus;
  topics: string[];
  patterns: string[];
  companies: string[];
  importance: Importance;
  confidence: number;
  attempts: number;
  timeSpentMinutes: number;
  lastSolvedDate?: string;
  nextRevisionDate?: string;
  revisionCount: number;
  revisionStatus: "Due" | "Soon" | "Scheduled" | "None";
  isFavorite: boolean;
  tags: string[];
  notes: string;
  hints: string;
  mistakes: string;
  intuition: string;
  approach: string;
  edgeCases: string;
  complexity: {
    time: string;
    space: string;
  };
  codeSnippets: CodeSnippet[];
  similarProblems: string[];
  revisionHistory: RevisionEntry[];
  createdAt: string;
  updatedAt: string;
};

export type PatternNote = {
  id: string;
  name: string;
  description: string;
  whenToUse: string;
  keywords: string[];
  templateCode: string;
  exampleProblems: string[];
  commonMistakes: string[];
  mentalModel: string;
  difficultyRating: number;
  masteryLevel: number;
};

export type Badge = {
  id: string;
  name: string;
  description: string;
  unlockedAt?: string;
};

export type UserProgress = {
  level: number;
  xp: number;
  xpForNextLevel: number;
  streak: number;
  weeklyGoal: number;
  solvedThisWeek: number;
  rankTitle: string;
  badges: Badge[];
};
