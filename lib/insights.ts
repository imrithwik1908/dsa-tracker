import { PatternNote, Problem, UserProgress } from "@/lib/types";

export type TopicInsight = {
  name: string;
  total: number;
  solved: number;
  confidence: number;
  timeSpent: number;
  weakCount: number;
  readiness: number;
};

export type PatternMasteryInsight = {
  name: string;
  taggedProblems: number;
  solvedProblems: number;
  averageConfidence: number;
  mastery: number;
};

export type LearningPlanItem = {
  id: string;
  title: string;
  kind: "Review" | "New Problem" | "Pattern" | "Boss Battle";
  detail: string;
  reason: string;
  minutes: number;
  priority: number;
};

export type Reminder = {
  id: string;
  title: string;
  detail: string;
  tone: "amber" | "green" | "blue" | "red";
};

export type LearningInsights = {
  solved: Problem[];
  due: Problem[];
  overdue: Problem[];
  soon: Problem[];
  lowConfidence: Problem[];
  comebackProblems: Problem[];
  bossBattles: Problem[];
  topicStats: TopicInsight[];
  weakestTopics: TopicInsight[];
  strongestTopics: TopicInsight[];
  patternMastery: PatternMasteryInsight[];
  problemOfDay: Problem;
  revisionOfDay: Problem;
  topicOfDay: TopicInsight;
  patternOfDay: PatternNote;
  reminders: Reminder[];
  plan: LearningPlanItem[];
  readinessScore: number;
  revisionLoad: number;
};

const today = "2026-07-05";

const emptyProblem: Problem = {
  id: "empty-first-problem",
  title: "Add your first problem",
  platform: "Custom",
  problemUrl: "",
  difficulty: "Easy",
  status: "Not Started",
  topics: ["Getting Started"],
  patterns: ["First Solve"],
  companies: [],
  importance: "Medium",
  confidence: 1,
  attempts: 0,
  timeSpentMinutes: 0,
  revisionCount: 0,
  revisionStatus: "None",
  isFavorite: false,
  tags: [],
  notes: "",
  hints: "",
  mistakes: "",
  intuition: "Create a problem from the tracker to start building your personal dataset.",
  approach: "",
  edgeCases: "",
  complexity: { time: "TBD", space: "TBD" },
  codeSnippets: [],
  similarProblems: [],
  revisionHistory: [],
  createdAt: today,
  updatedAt: today
};

const emptyPattern: PatternNote = {
  id: "empty-first-pattern",
  name: "Create your first pattern",
  description: "Add a reusable DSA pattern once you solve a few related problems.",
  whenToUse: "When you notice a repeated approach.",
  keywords: [],
  templateCode: "",
  exampleProblems: [],
  commonMistakes: [],
  mentalModel: "Patterns become useful after they are tied to real solved problems.",
  difficultyRating: 1,
  masteryLevel: 0
};

export function getLearningInsights(
  problems: Problem[],
  patterns: PatternNote[],
  progress: UserProgress
): LearningInsights {
  if (problems.length === 0 && patterns.length === 0) {
    const emptyTopic: TopicInsight = {
      name: "Getting Started",
      total: 0,
      solved: 0,
      confidence: 0,
      timeSpent: 0,
      weakCount: 0,
      readiness: 0
    };
    return {
      solved: [],
      due: [],
      overdue: [],
      soon: [],
      lowConfidence: [],
      comebackProblems: [],
      bossBattles: [],
      topicStats: [],
      weakestTopics: [],
      strongestTopics: [],
      patternMastery: [],
      problemOfDay: emptyProblem,
      revisionOfDay: emptyProblem,
      topicOfDay: emptyTopic,
      patternOfDay: emptyPattern,
      reminders: [
        {
          id: "empty-start",
          title: "No saved work yet",
          detail: "Add your first problem to begin generating reminders.",
          tone: "blue"
        }
      ],
      plan: [
        {
          id: "add-problem",
          kind: "New Problem",
          title: "Add your first problem",
          detail: "Start with one LeetCode problem you actually worked on.",
          reason: "Your account is empty, so the first step is creating a real record.",
          minutes: 5,
          priority: 1
        },
        {
          id: "add-pattern",
          kind: "Pattern",
          title: "Create your first pattern tag",
          detail: "Examples: Sliding Window, DFS, Prefix Sum, DP.",
          reason: "Pattern mastery depends on tagged problems and confidence scores.",
          minutes: 5,
          priority: 2
        }
      ],
      readinessScore: 0,
      revisionLoad: 0
    };
  }

  const solved = problems.filter((problem) => ["Solved", "Mastered"].includes(problem.status));
  const due = problems.filter((problem) => problem.revisionStatus === "Due" || isDue(problem.nextRevisionDate));
  const overdue = problems.filter((problem) => isOverdue(problem.nextRevisionDate));
  const soon = problems.filter((problem) => problem.revisionStatus === "Soon" || daysUntil(problem.nextRevisionDate) <= 3);
  const lowConfidence = problems.filter((problem) => toTenPointConfidence(problem.confidence) < 8);
  const comebackProblems = problems
    .filter((problem) => problem.attempts >= 2 && problem.status !== "Mastered")
    .sort((a, b) => b.attempts - a.attempts);
  const bossBattles = problems
    .filter((problem) => problem.difficulty === "Hard" || problem.tags.includes("boss-battle"))
    .sort((a, b) => a.confidence - b.confidence);

  const topicStats = buildTopicStats(problems);
  const patternMastery = buildPatternMastery(problems, patterns);
  const weakestTopics = [...topicStats].sort((a, b) => a.readiness - b.readiness).slice(0, 4);
  const strongestTopics = [...topicStats].sort((a, b) => b.readiness - a.readiness).slice(0, 4);

  const problemOfDay =
    lowConfidence.find((problem) => problem.difficulty !== "Hard") ??
    problems.find((problem) => problem.status === "Attempted") ??
    problems.find((problem) => problem.status === "Not Started") ??
    problems[0] ??
    emptyProblem;
  const revisionOfDay = due[0] ?? lowConfidence[0] ?? solved[0] ?? problems[0] ?? emptyProblem;
  const topicOfDay = weakestTopics[0] ?? topicStats[0] ?? {
    name: "Arrays",
    total: 0,
    solved: 0,
    confidence: 0,
    timeSpent: 0,
    weakCount: 0,
    readiness: 0
  };
  const patternOfDay =
    [...patterns].sort((a, b) => {
      const aScore = patternMastery.find((item) => item.name === a.name)?.mastery ?? a.masteryLevel;
      const bScore = patternMastery.find((item) => item.name === b.name)?.mastery ?? b.masteryLevel;
      return aScore - bScore;
    })[0] ?? patterns[0] ?? emptyPattern;

  const readinessScore = clamp(
    Math.round(
      solved.length * 5 +
        progress.streak * 4 +
        average(topicStats.map((topic) => topic.readiness)) * 0.5 -
        lowConfidence.length * 4 -
        overdue.length * 3
    ),
    0,
    99
  );
  const revisionLoad = clamp(Math.round((due.length * 18 + soon.length * 8 + lowConfidence.length * 10) / Math.max(problems.length, 1)), 0, 100);

  return {
    solved,
    due,
    overdue,
    soon,
    lowConfidence,
    comebackProblems,
    bossBattles,
    topicStats,
    weakestTopics,
    strongestTopics,
    patternMastery,
    problemOfDay,
    revisionOfDay,
    topicOfDay,
    patternOfDay,
    readinessScore,
    revisionLoad,
    reminders: buildReminders(due, overdue, lowConfidence, problemOfDay, topicOfDay),
    plan: buildLearningPlan(problemOfDay, revisionOfDay, patternOfDay, topicOfDay, bossBattles[0])
  };
}

function buildTopicStats(problems: Problem[]) {
  const stats = new Map<string, Omit<TopicInsight, "readiness">>();

  problems.forEach((problem) => {
    problem.topics.forEach((topic) => {
      const current = stats.get(topic) ?? {
        name: topic,
        total: 0,
        solved: 0,
        confidence: 0,
        timeSpent: 0,
        weakCount: 0
      };
      current.total += 1;
      current.solved += ["Solved", "Mastered"].includes(problem.status) ? 1 : 0;
      current.confidence += toTenPointConfidence(problem.confidence);
      current.timeSpent += problem.timeSpentMinutes;
      current.weakCount += toTenPointConfidence(problem.confidence) < 8 ? 1 : 0;
      stats.set(topic, current);
    });
  });

  return [...stats.values()]
    .map((topic) => {
      const avgConfidence = topic.confidence / topic.total;
      const solvedRatio = topic.solved / topic.total;
      return {
        ...topic,
        confidence: Math.round(avgConfidence * 10) / 10,
        readiness: clamp(Math.round(solvedRatio * 42 + avgConfidence * 6 + (1 - topic.weakCount / topic.total) * 18), 0, 100)
      };
    })
    .sort((a, b) => b.total - a.total || a.readiness - b.readiness);
}

export function buildPatternMastery(problems: Problem[], patterns: PatternNote[]): PatternMasteryInsight[] {
  const names = new Set([...patterns.map((pattern) => pattern.name), ...problems.flatMap((problem) => problem.patterns)]);

  return [...names].map((name) => {
    const tagged = problems.filter((problem) => problem.patterns.includes(name));
    const solved = tagged.filter((problem) => ["Solved", "Mastered"].includes(problem.status));
    const averageConfidence = average(tagged.map((problem) => toTenPointConfidence(problem.confidence)));
    const solvedRatio = tagged.length ? solved.length / tagged.length : 0;
    const coverageBonus = Math.min(1, tagged.length / 5) * 15;
    const mastery = clamp(Math.round(averageConfidence * 6 + solvedRatio * 25 + coverageBonus), 0, 100);

    return {
      name,
      taggedProblems: tagged.length,
      solvedProblems: solved.length,
      averageConfidence: Math.round(averageConfidence * 10) / 10,
      mastery
    };
  }).sort((a, b) => b.mastery - a.mastery);
}

export function toTenPointConfidence(confidence: number) {
  return Math.min(10, Math.max(1, confidence));
}

export function confidenceClass(confidence: number) {
  const value = toTenPointConfidence(confidence);
  if (value >= 9) return "Mastered";
  if (value >= 8) return "Solid";
  if (value >= 6) return "Building";
  return "Redo";
}

function buildReminders(
  due: Problem[],
  overdue: Problem[],
  lowConfidence: Problem[],
  problemOfDay: Problem,
  topicOfDay: TopicInsight
): Reminder[] {
  return [
    overdue.length
      ? {
          id: "overdue",
          title: `${overdue.length} overdue review${overdue.length === 1 ? "" : "s"}`,
          detail: `${overdue[0].title} should be redone before new work.`,
          tone: "red" as const
        }
      : {
          id: "revision",
          title: due.length ? `${due.length} review due today` : "Revision queue is light",
          detail: due[0]?.title ?? "Use the extra space for one pattern refresh.",
          tone: due.length ? ("amber" as const) : ("green" as const)
        },
    {
      id: "problem-day",
      title: "Problem of the day",
      detail: `${problemOfDay.title} · ${problemOfDay.difficulty} · confidence ${toTenPointConfidence(problemOfDay.confidence)}/10`,
      tone: "blue"
    },
    {
      id: "topic-day",
      title: "Topic of the day",
      detail: `${topicOfDay.name} is at ${topicOfDay.readiness}% readiness with ${topicOfDay.weakCount} weak spot${topicOfDay.weakCount === 1 ? "" : "s"}.`,
      tone: topicOfDay.readiness >= 70 ? "green" : "amber"
    },
    {
      id: "confidence",
      title: lowConfidence.length ? "Confidence repair" : "Confidence stable",
      detail: lowConfidence[0]?.mistakes ?? "No low-confidence problem is currently leading the queue.",
      tone: lowConfidence.length ? "amber" : "green"
    }
  ];
}

function buildLearningPlan(
  problemOfDay: Problem,
  revisionOfDay: Problem,
  patternOfDay: PatternNote,
  topicOfDay: TopicInsight,
  bossBattle?: Problem
): LearningPlanItem[] {
  return [
    {
      id: "review",
      kind: "Review",
      title: `Redo ${revisionOfDay.title}`,
      detail: "Solve from memory, then compare against your previous approach.",
      reason: revisionOfDay.mistakes || "Revision keeps solved problems from fading.",
      minutes: 25,
      priority: 1
    },
    {
      id: "pattern",
      kind: "Pattern",
      title: `Refresh ${patternOfDay.name}`,
      detail: patternOfDay.mentalModel,
      reason: `${topicOfDay.name} is today’s weakest topic signal.`,
      minutes: 15,
      priority: 2
    },
    {
      id: "new",
      kind: "New Problem",
      title: problemOfDay.title,
      detail: `${problemOfDay.difficulty} · ${problemOfDay.topics.join(", ")}`,
      reason: toTenPointConfidence(problemOfDay.confidence) < 8 ? "Below 8/10 confidence makes this a high-leverage redo." : "Keeps weekly progress moving.",
      minutes: 35,
      priority: 3
    },
    {
      id: "boss",
      kind: "Boss Battle",
      title: bossBattle?.title ?? problemOfDay.title,
      detail: "Optional stretch: timed attempt with notes hidden.",
      reason: "Hard mixed-topic practice calibrates interview readiness.",
      minutes: 45,
      priority: 4
    }
  ];
}

function isDue(date?: string) {
  if (!date) return false;
  return date <= today;
}

function isOverdue(date?: string) {
  if (!date) return false;
  return date < today;
}

function daysUntil(date?: string) {
  if (!date) return Number.POSITIVE_INFINITY;
  const day = new Date(`${today}T00:00:00`);
  const target = new Date(`${date}T00:00:00`);
  return Math.ceil((target.getTime() - day.getTime()) / 86400000);
}

function average(values: number[]) {
  if (!values.length) return 0;
  return values.reduce((sum, value) => sum + value, 0) / values.length;
}

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}
