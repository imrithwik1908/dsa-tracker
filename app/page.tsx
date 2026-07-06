"use client";

import { useEffect, useMemo, useState } from "react";
import { AppShell, AppView } from "@/components/app-shell";
import { AuthScreen } from "@/components/auth-screen";
import { Dashboard } from "@/components/dashboard";
import { ProblemTracker } from "@/components/problem-tracker";
import {
  AnalyticsPage,
  DailyFocusPage,
  PatternsLibrary,
  ProfilePage,
  RevisionPage,
  SettingsPage
} from "@/components/workspace-pages";
import { apiRequest, AuthUser } from "@/lib/api-client";
import { getProgressFromProblems } from "@/lib/progress";
import { PatternNote, Problem } from "@/lib/types";

export default function Home() {
  const [activeView, setActiveView] = useState<AppView>("dashboard");
  const [user, setUser] = useState<AuthUser | null>(null);
  const [problems, setProblems] = useState<Problem[]>([]);
  const [patterns, setPatterns] = useState<PatternNote[]>([]);
  const [isBooting, setIsBooting] = useState(true);
  const [isLoadingData, setIsLoadingData] = useState(false);

  useEffect(() => {
    async function boot() {
      try {
        const result = await apiRequest<{ user: AuthUser | null }>("/api/auth/me");
        setUser(result.user);
        if (result.user) await loadWorkspaceData();
      } finally {
        setIsBooting(false);
      }
    }
    boot();
  }, []);

  const sortedProblems = useMemo(
    () => [...problems].map(normalizeProblem).sort((a, b) => Number(b.isFavorite) - Number(a.isFavorite)),
    [problems]
  );
  const dailyGoalCount = user?.profile?.dailyGoalCount ?? 1;
  const progress = useMemo(() => getProgressFromProblems(sortedProblems, dailyGoalCount), [dailyGoalCount, sortedProblems]);

  async function loadWorkspaceData() {
    setIsLoadingData(true);
    try {
      const [problemResult, patternResult] = await Promise.all([
        apiRequest<{ problems: Problem[] }>("/api/problems"),
        apiRequest<{ patterns: PatternNote[] }>("/api/patterns")
      ]);
      setProblems(problemResult.problems.map(normalizeProblem));
      setPatterns(patternResult.patterns);
    } finally {
      setIsLoadingData(false);
    }
  }

  async function handleAuthenticated(nextUser: AuthUser) {
    setUser(nextUser);
    await loadWorkspaceData();
  }

  async function logout() {
    await apiRequest("/api/auth/logout", { method: "POST" });
    setUser(null);
    setProblems([]);
    setPatterns([]);
    setActiveView("dashboard");
  }

  function addProblem(problem: Problem) {
    setProblems((current) => [problem, ...current]);
    apiRequest("/api/problems", { method: "POST", body: JSON.stringify(problem) }).catch(loadWorkspaceData);
  }

  function updateProblem(problem: Problem) {
    setProblems((current) => current.map((item) => (item.id === problem.id ? problem : item)));
    apiRequest(`/api/problems/${problem.id}`, { method: "PUT", body: JSON.stringify(problem) }).catch(loadWorkspaceData);
  }

  function deleteProblem(id: string) {
    setProblems((current) => current.filter((item) => item.id !== id));
    apiRequest(`/api/problems/${id}`, { method: "DELETE" }).catch(loadWorkspaceData);
  }

  function addPattern(pattern: PatternNote) {
    setPatterns((current) => [pattern, ...current]);
    apiRequest("/api/patterns", { method: "POST", body: JSON.stringify(pattern) }).catch(loadWorkspaceData);
  }

  function updatePattern(pattern: PatternNote) {
    setPatterns((current) => current.map((item) => (item.id === pattern.id ? pattern : item)));
    apiRequest(`/api/patterns/${pattern.id}`, { method: "PUT", body: JSON.stringify(pattern) }).catch(loadWorkspaceData);
  }

  function deletePattern(id: string) {
    setPatterns((current) => current.filter((item) => item.id !== id));
    apiRequest(`/api/patterns/${id}`, { method: "DELETE" }).catch(loadWorkspaceData);
  }

  async function updateSettings(profile: NonNullable<AuthUser["profile"]>) {
    const result = await apiRequest<{ user: AuthUser }>("/api/user/settings", {
      method: "PUT",
      body: JSON.stringify(profile)
    });
    setUser(result.user);
  }

  if (isBooting) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-black text-white">
        <div className="text-center">
          <p className="eyebrow">DSA Journey</p>
          <p className="mt-4 text-2xl font-semibold">Loading your workspace...</p>
        </div>
      </main>
    );
  }

  if (!user) {
    return <AuthScreen onAuthenticated={handleAuthenticated} />;
  }

  return (
    <AppShell activeView={activeView} onViewChange={setActiveView} username={user.username} onLogout={logout}>
      {isLoadingData ? (
        <section className="py-12">
          <p className="eyebrow">Syncing</p>
          <h1 className="mt-4 text-5xl font-semibold">Loading your MongoDB workspace.</h1>
        </section>
      ) : null}
      {!isLoadingData && activeView === "dashboard" ? (
        <Dashboard
          problems={sortedProblems}
          patterns={patterns}
          progress={progress}
          dailyGoalCount={dailyGoalCount}
          onOpenProblems={() => setActiveView("problems")}
          onOpenDaily={() => setActiveView("daily")}
        />
      ) : null}
      {!isLoadingData && activeView === "problems" ? (
        <ProblemTracker
          problems={sortedProblems}
          onAddProblem={addProblem}
          onUpdateProblem={updateProblem}
          onDeleteProblem={deleteProblem}
        />
      ) : null}
      {!isLoadingData && activeView === "patterns" ? (
        <PatternsLibrary
          patterns={patterns}
          problems={sortedProblems}
          onAddPattern={addPattern}
          onUpdatePattern={updatePattern}
          onDeletePattern={deletePattern}
        />
      ) : null}
      {!isLoadingData && activeView === "revision" ? (
        <RevisionPage
          problems={sortedProblems}
          patterns={patterns}
          progress={progress}
          onUpdateProblem={updateProblem}
        />
      ) : null}
      {!isLoadingData && activeView === "daily" ? (
        <DailyFocusPage
          problems={sortedProblems}
          patterns={patterns}
          progress={progress}
          onOpenProblems={() => setActiveView("problems")}
        />
      ) : null}
      {!isLoadingData && activeView === "analytics" ? (
        <AnalyticsPage problems={sortedProblems} patterns={patterns} progress={progress} />
      ) : null}
      {!isLoadingData && activeView === "profile" ? (
        <ProfilePage progress={progress} problems={sortedProblems} />
      ) : null}
      {!isLoadingData && activeView === "settings" ? (
        <SettingsPage user={user} onUpdateSettings={updateSettings} />
      ) : null}
    </AppShell>
  );
}

function normalizeProblem(problem: Problem): Problem {
  return {
    ...problem,
    confidence: Math.min(10, Math.max(1, problem.confidence))
  };
}
