import { Problem, UserProgress } from "@/lib/types";

const xpByDifficulty = {
  Easy: 10,
  Medium: 25,
  Hard: 50
} as const;

export function getProgressFromProblems(problems: Problem[], dailyGoalCount = 1): UserProgress {
  const solved = problems.filter((problem) => ["Solved", "Mastered"].includes(problem.status));
  const xp = solved.reduce((total, problem) => {
    const masteryBonus = problem.status === "Mastered" ? 20 : 0;
    return total + xpByDifficulty[problem.difficulty] + masteryBonus + problem.revisionCount * 5;
  }, 0);
  const level = Math.max(1, Math.floor(xp / 120) + 1);
  const xpForNextLevel = level * 120;
  const solvedThisWeek = solved.filter((problem) => {
    if (!problem.lastSolvedDate) return false;
    const solvedAt = new Date(`${problem.lastSolvedDate}T00:00:00`);
    const now = new Date();
    const diffDays = (now.getTime() - solvedAt.getTime()) / 86400000;
    return diffDays >= 0 && diffDays <= 7;
  }).length;
  const dailyGoal = Math.max(1, dailyGoalCount);

  return {
    level,
    xp,
    xpForNextLevel,
    streak: getCompletedDayStreak(solved, dailyGoal),
    weeklyGoal: 10,
    solvedThisWeek,
    rankTitle: rankForLevel(level),
    badges: buildBadges(problems)
  };
}

function getCompletedDayStreak(solved: Problem[], dailyGoal: number) {
  const solvedByDate = solved.reduce<Record<string, number>>((acc, problem) => {
    const date = problem.lastSolvedDate ?? problem.updatedAt?.slice(0, 10);
    if (!date) return acc;
    acc[date] = (acc[date] ?? 0) + 1;
    return acc;
  }, {});
  let streak = 0;
  const date = new Date();

  while (true) {
    const key = date.toISOString().slice(0, 10);
    if ((solvedByDate[key] ?? 0) < dailyGoal) break;
    streak += 1;
    date.setDate(date.getDate() - 1);
  }

  return streak;
}

function rankForLevel(level: number) {
  if (level >= 50) return "Interview Beast";
  if (level >= 30) return "Algorithm Architect";
  if (level >= 20) return "DSA Warrior";
  if (level >= 10) return "Problem Solver";
  if (level >= 5) return "Pattern Seeker";
  return "Beginner";
}

function buildBadges(problems: Problem[]) {
  const solved = problems.filter((problem) => ["Solved", "Mastered"].includes(problem.status));
  const badges = [];

  if (solved.length > 0) {
    badges.push({
      id: "first-solve",
      name: "First Problem Solved",
      description: "Your database has its first completed solve.",
      unlockedAt: solved[0].lastSolvedDate ?? solved[0].updatedAt
    });
  }

  if (solved.some((problem) => problem.difficulty === "Hard")) {
    badges.push({
      id: "first-hard",
      name: "First Hard Problem",
      description: "A hard problem has entered the solved column.",
      unlockedAt: solved.find((problem) => problem.difficulty === "Hard")?.lastSolvedDate
    });
  }

  if (problems.some((problem) => problem.revisionCount >= 3)) {
    badges.push({
      id: "revision-master",
      name: "Revision Master",
      description: "You have revised a problem at least three times."
    });
  }

  return badges;
}
