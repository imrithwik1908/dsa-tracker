"use client";

import { useMemo, useState } from "react";
import { ArrowLeft, ArrowRight, Award, Bell, Brain, CalendarDays, Flame, RotateCcw, Target, Trophy } from "lucide-react";
import { motion } from "framer-motion";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ProgressBar } from "@/components/ui/progress";
import { PatternNote, Problem, UserProgress } from "@/lib/types";
import { getLearningInsights, toTenPointConfidence } from "@/lib/insights";
import { motivationQuotes } from "@/lib/quotes";
import { formatMinutes, percent } from "@/lib/utils";

export function Dashboard({
  problems,
  patterns,
  progress,
  dailyGoalCount,
  onOpenProblems,
  onOpenDaily
}: {
  problems: Problem[];
  patterns: PatternNote[];
  progress: UserProgress;
  dailyGoalCount: number;
  onOpenProblems: () => void;
  onOpenDaily: () => void;
}) {
  const solved = problems.filter((problem) => ["Solved", "Mastered"].includes(problem.status));
  const insights = getLearningInsights(problems, patterns, progress);
  const minutes = problems.reduce((sum, problem) => sum + problem.timeSpentMinutes, 0);
  const readiness = insights.readinessScore;
  const isEmpty = problems.length === 0 && patterns.length === 0;
  const quote = useMemo(
    () => motivationQuotes[Math.floor(Math.random() * motivationQuotes.length)],
    []
  );

  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45 }}
      className="space-y-4"
    >
      <section className="py-6 sm:py-8">
        <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_420px] lg:items-center">
          <div>
            <Badge tone="blue">Level {progress.level} · {progress.rankTitle}</Badge>
            <h1 className="mt-6 max-w-4xl text-4xl font-semibold leading-[1.02] tracking-normal text-white sm:text-6xl lg:text-7xl">
              {isEmpty ? "A clean slate for your DSA journey." : "Your quiet operating system for DSA progress."}
            </h1>
            <p className="mt-5 max-w-2xl text-base leading-7 text-white/60 sm:text-lg">
              {isEmpty
                ? "No problems, patterns, XP, badges, or streaks yet. Add your first problem when you are ready."
                : "A calmer place to choose today’s work, preserve the reasoning behind every solve, and keep weak spots visible without making practice feel noisy."}
            </p>
            <div className="mt-7 grid gap-4 xl:grid-cols-[auto_minmax(0,1fr)] xl:items-center">
              <div className="flex flex-wrap gap-3">
                <Button variant="primary" onClick={onOpenDaily}>
                  Start today <ArrowRight size={16} />
                </Button>
                <Button onClick={onOpenProblems}>Open tracker</Button>
              </div>
              <div className="border-l border-white/15 pl-5">
                <p className="eyebrow">Today’s quote</p>
                <p className="mt-2 text-base leading-7 text-white/72">{quote}</p>
              </div>
            </div>
          </div>

          <div className="rounded-[2rem] border border-white/10 bg-black/54 p-5 shadow-soft backdrop-blur-2xl">
            <div className="flex items-center justify-between gap-6">
              <div>
                <p className="eyebrow">Current arc</p>
                <p className="mt-3 text-4xl font-semibold">{progress.xp}</p>
                <p className="mt-1 text-sm text-white/50">XP toward {progress.xpForNextLevel}</p>
              </div>
              <Trophy className="text-calm-amber" size={40} />
            </div>
            <ProgressBar value={percent(progress.xp, progress.xpForNextLevel)} className="mt-6 h-2.5" tone="amber" />
            <div className="mt-6 grid grid-cols-3 divide-x divide-white/10 border-t border-white/10 pt-5">
              <HeroMetric label="Solved" value={solved.length} />
              <HeroMetric label="Streak" value={`${progress.streak}d`} />
              <HeroMetric label="Ready" value={`${readiness}%`} />
            </div>
            <div className="mt-5 grid gap-3 border-t border-white/10 pt-5">
              <button
                type="button"
                onClick={onOpenDaily}
                className="flex items-center justify-between rounded-2xl border border-white/10 bg-white/[0.035] px-4 py-3 text-left transition hover:border-white/20 hover:bg-white/[0.06]"
              >
                <span>
                  <span className="block text-sm font-medium">Today’s command center</span>
                  <span className="mt-1 block text-xs text-white/45">{getSolvedToday(problems)}/{dailyGoalCount} solved today</span>
                </span>
                <ArrowRight size={16} className="text-white/45" />
              </button>
            </div>
          </div>
        </div>
      </section>

      <section className="flow-section">
        <div className="grid gap-8 lg:grid-cols-[0.75fr_1.25fr]">
          <div>
            <p className="eyebrow">Learning plan</p>
            <h2 className="mt-4 text-3xl font-semibold sm:text-5xl">Today already has a shape.</h2>
            <p className="mt-5 leading-7 text-white/50">
              {isEmpty
                ? "Start by adding one problem and one pattern tag. The plan will become personalized as soon as you log real work."
                : "The plan balances revision, pattern repair, new problem pressure, and one optional stretch."}
            </p>
          </div>
          <div className="space-y-1">
            {insights.plan.map((item) => (
              <div key={item.id} className="grid gap-4 border-t border-white/10 py-5 sm:grid-cols-[96px_1fr_auto] sm:items-center">
                <Badge tone={item.kind === "Review" ? "amber" : item.kind === "Pattern" ? "blue" : item.kind === "Boss Battle" ? "red" : "green"}>
                  {item.kind}
                </Badge>
                <div>
                  <p className="text-2xl font-semibold">{item.title}</p>
                  <p className="mt-2 text-sm leading-6 text-white/50">{item.reason}</p>
                </div>
                <span className="text-sm text-white/40">{item.minutes} min</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="flow-section">
        <div className="grid gap-8 lg:grid-cols-[0.75fr_1.25fr] lg:items-start">
          <div>
            <p className="eyebrow">Practice calendar</p>
            <h2 className="mt-4 text-3xl font-semibold sm:text-5xl">Monthly rhythm, daily rings.</h2>
            <p className="mt-5 leading-7 text-white/50">
              Each date shows solved progress against the daily goal, plus small reminders for due or low-confidence work.
            </p>
          </div>
          <PracticeCalendar problems={problems} dailyGoalCount={dailyGoalCount} />
        </div>
      </section>

      <section className="flow-section">
        <DailyLaunchCard
          insights={insights}
          progress={progress}
          solvedToday={getSolvedToday(problems)}
          dailyGoalCount={dailyGoalCount}
          onOpenDaily={onOpenDaily}
        />
      </section>

      <section className="flow-section">
        <div className="grid gap-8 lg:grid-cols-[0.8fr_1.2fr] lg:items-start">
          <div>
            <p className="eyebrow">Today’s signal</p>
            <h2 className="mt-4 text-3xl font-semibold sm:text-5xl">Continue where the work is warm.</h2>
          </div>
          <div className="space-y-5">
            <FlowRow
              icon={<Target size={18} />}
              label="Problem of the day"
              title={insights.problemOfDay.title}
              detail={`${insights.problemOfDay.difficulty} · ${insights.problemOfDay.patterns.join(", ") || insights.problemOfDay.topics.join(", ")}`}
            />
            <FlowRow
              icon={<RotateCcw size={18} />}
              label="Redo reminder"
              title={insights.revisionOfDay.title}
              detail={insights.revisionOfDay.mistakes || "Redo this problem before adding fresh work."}
            />
            <FlowRow
              icon={<Brain size={18} />}
              label="Topic of the day"
              title={insights.topicOfDay.name}
              detail={`${insights.topicOfDay.readiness}% readiness · ${insights.topicOfDay.weakCount} weak spot${insights.topicOfDay.weakCount === 1 ? "" : "s"}`}
            />
            <FlowRow
              icon={<Flame size={18} />}
              label="No Zero Day"
              title={`${progress.streak} day streak`}
              detail={`${progress.solvedThisWeek}/${progress.weeklyGoal} weekly goal · ${formatMinutes(minutes)} invested`}
            />
          </div>
        </div>
      </section>

      <section className="flow-section">
        <div className="grid gap-8 lg:grid-cols-[0.75fr_1.25fr]">
          <div>
            <p className="eyebrow">Reminders</p>
            <h2 className="mt-4 text-3xl font-semibold sm:text-5xl">Nothing important should disappear.</h2>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            {insights.reminders.map((reminder) => (
              <div key={reminder.id} className="rounded-[1.5rem] border border-white/10 bg-white/[0.035] p-5 backdrop-blur-2xl">
                <div className="flex items-center gap-3">
                  <div className="flex h-9 w-9 items-center justify-center rounded-full bg-white text-black">
                    <Bell size={16} />
                  </div>
                  <Badge tone={reminder.tone}>{reminder.tone}</Badge>
                </div>
                <p className="mt-5 text-xl font-semibold">{reminder.title}</p>
                <p className="mt-2 text-sm leading-6 text-white/50">{reminder.detail}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="flow-section">
        <div className="grid gap-10 lg:grid-cols-2">
          <div>
            <p className="eyebrow">Pattern mastery</p>
            <h2 className="mt-4 text-3xl font-semibold">A focused map, not a spreadsheet.</h2>
            {patterns.length === 0 ? (
              <div className="mt-8 border-t border-white/10 py-6">
                <p className="text-2xl font-semibold">No patterns yet.</p>
                <p className="mt-2 text-sm leading-6 text-white/50">
                  Add patterns manually or tag problems as you solve them.
                </p>
              </div>
            ) : null}
            <div className="mt-8 space-y-6">
              {patterns.map((pattern) => {
                const calculated = insights.patternMastery.find((item) => item.name === pattern.name)?.mastery ?? pattern.masteryLevel;
                return (
                <div key={pattern.id}>
                  <div className="mb-3 flex items-end justify-between gap-4">
                    <div>
                      <p className="text-lg font-medium">{pattern.name}</p>
                      <p className="mt-1 text-sm text-white/50">{pattern.mentalModel}</p>
                    </div>
                    <span className="text-sm text-white/50">{calculated}%</span>
                  </div>
                  <ProgressBar value={calculated} tone={calculated > 60 ? "green" : "blue"} />
                </div>
              )})}
            </div>
          </div>

          <div>
            <p className="eyebrow">Momentum</p>
            <div className="mt-4 space-y-4">
              {progress.badges.map((badge, index) => (
                <div key={badge.id} className="group flex gap-4 border-l border-white/10 py-3 pl-5">
                  <div className="mt-1 flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-white/10 bg-white/[0.04] text-white/60 transition group-hover:text-white">
                    {index === 0 ? <Award size={16} /> : index === 1 ? <Brain size={16} /> : <Flame size={16} />}
                  </div>
                  <div>
                    <p className="text-lg font-medium">{badge.name}</p>
                    <p className="mt-1 text-sm leading-6 text-white/50">{badge.description}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </motion.div>
  );
}

function HeroMetric({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="px-4 first:pl-0 last:pr-0">
      <p className="text-2xl font-semibold">{value}</p>
      <p className="mt-1 text-xs text-white/40">{label}</p>
    </div>
  );
}

function PracticeCalendar({ problems, dailyGoalCount }: { problems: Problem[]; dailyGoalCount: number }) {
  const [monthOffset, setMonthOffset] = useState(0);
  const monthDate = useMemo(() => {
    const date = new Date();
    date.setMonth(date.getMonth() + monthOffset);
    return date;
  }, [monthOffset]);
  const days = buildCalendarDays(problems, dailyGoalCount, monthDate);
  const completed = days.filter((day) => day.ratio >= 1).length;
  const dueCount = days.reduce((sum, day) => sum + day.due, 0);
  const monthLabel = monthDate.toLocaleDateString(undefined, { month: "long", year: "numeric" });

  return (
    <div className="rounded-[2rem] border border-white/10 bg-black/68 p-5 shadow-soft backdrop-blur-2xl">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-white text-black">
            <CalendarDays size={18} />
          </div>
          <div>
            <p className="font-medium">{monthLabel}</p>
            <p className="mt-1 text-xs text-white/42">{completed} complete rings · {dueCount} dated reminders</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Button size="icon" variant="ghost" onClick={() => setMonthOffset((value) => value - 1)} aria-label="Previous month">
            <ArrowLeft size={16} />
          </Button>
          <Badge tone={completed ? "green" : "blue"}>{dailyGoalCount} solve{dailyGoalCount === 1 ? "" : "s"}/day</Badge>
          <Button size="icon" variant="ghost" onClick={() => setMonthOffset((value) => value + 1)} aria-label="Next month">
            <ArrowRight size={16} />
          </Button>
        </div>
      </div>

      <div className="mt-6 grid grid-cols-7 gap-2 text-center text-xs font-medium uppercase tracking-[0.16em] text-white/32">
        {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((day) => <span key={day}>{day}</span>)}
      </div>
      <div className="mt-6 grid grid-cols-7 gap-2">
        {days.map((day) => (
          <div key={day.date} className={day.inMonth ? "group relative flex min-h-20 flex-col items-center gap-2 rounded-2xl border border-white/10 bg-white/[0.025] px-2 py-3" : "group relative flex min-h-20 flex-col items-center gap-2 rounded-2xl border border-white/[0.04] bg-white/[0.01] px-2 py-3 opacity-35"}>
            <div
              className="grid h-11 w-11 place-items-center rounded-full text-sm font-semibold"
              style={{
                background: `conic-gradient(${day.ratio >= 1 ? "#9bd8b4" : day.ratio > 0 ? "#e2be7d" : "rgba(255,255,255,0.12)"} ${Math.min(day.ratio, 1) * 360}deg, rgba(255,255,255,0.08) 0deg)`,
                boxShadow: day.isToday ? "0 0 0 1px rgba(255,255,255,0.45), 0 0 28px rgba(255,255,255,0.1)" : undefined
              }}
            >
              <span className="grid h-8 w-8 place-items-center rounded-full bg-black text-white/80">{day.dayNumber}</span>
            </div>
            <span className="text-[10px] uppercase tracking-[0.16em] text-white/32">{day.solved ? `${day.solved}/${dailyGoalCount}` : day.due ? `${day.due} due` : ""}</span>
            {(day.due || day.lowConfidence) ? (
              <div className="absolute right-2 top-2 h-2 w-2 rounded-full bg-calm-amber" />
            ) : null}
            <div className="pointer-events-none absolute bottom-full left-1/2 z-20 mb-2 hidden w-48 -translate-x-1/2 rounded-xl border border-white/10 bg-black/95 p-3 text-xs leading-5 text-white/58 shadow-soft group-hover:block">
              <p className="font-medium text-white">{day.label}</p>
              <p>{day.solved} solved · {Math.round(day.ratio * 100)}% of goal</p>
              <p>{day.due} due · {day.lowConfidence} below 8/10</p>
            </div>
          </div>
        ))}
      </div>
      <div className="mt-5 flex flex-wrap gap-3 text-xs text-white/42">
        <span className="inline-flex items-center gap-2"><span className="h-2 w-2 rounded-full bg-calm-green" /> complete</span>
        <span className="inline-flex items-center gap-2"><span className="h-2 w-2 rounded-full bg-calm-amber" /> partial or reminder</span>
        <span className="inline-flex items-center gap-2"><span className="h-2 w-2 rounded-full bg-white/20" /> no logged solve</span>
      </div>
    </div>
  );
}

function buildCalendarDays(problems: Problem[], dailyGoalCount: number, monthDate: Date) {
  const dailyGoal = Math.max(1, dailyGoalCount);
  const solvedByDate = countDates(
    problems
      .filter((problem) => ["Solved", "Mastered"].includes(problem.status))
      .map((problem) => problem.lastSolvedDate ?? problem.updatedAt?.slice(0, 10))
      .filter(Boolean) as string[]
  );
  const dueByDate = countDates(problems.map((problem) => problem.nextRevisionDate).filter(Boolean) as string[]);
  const lowConfidenceByDate = countDates(
    problems
      .filter((problem) => toTenPointConfidence(problem.confidence) < 8)
      .map((problem) => problem.nextRevisionDate ?? problem.updatedAt?.slice(0, 10))
      .filter(Boolean) as string[]
  );
  const today = new Date();
  const firstOfMonth = new Date(monthDate.getFullYear(), monthDate.getMonth(), 1);
  const gridStart = new Date(firstOfMonth);
  gridStart.setDate(1 - firstOfMonth.getDay());

  return Array.from({ length: 42 }, (_, index) => {
    const date = new Date(gridStart);
    date.setDate(gridStart.getDate() + index);
    const key = date.toISOString().slice(0, 10);
    const solved = solvedByDate[key] ?? 0;
    return {
      date: key,
      label: date.toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" }),
      weekday: date.toLocaleDateString(undefined, { weekday: "short" }).slice(0, 3),
      dayNumber: date.getDate(),
      solved,
      due: dueByDate[key] ?? 0,
      lowConfidence: lowConfidenceByDate[key] ?? 0,
      ratio: solved / dailyGoal,
      isToday: key === today.toISOString().slice(0, 10),
      inMonth: date.getMonth() === monthDate.getMonth()
    };
  });
}

function countDates(dates: string[]) {
  return dates.reduce<Record<string, number>>((acc, date) => {
    acc[date] = (acc[date] ?? 0) + 1;
    return acc;
  }, {});
}

function DailyLaunchCard({
  insights,
  progress,
  solvedToday,
  dailyGoalCount,
  onOpenDaily
}: {
  insights: ReturnType<typeof getLearningInsights>;
  progress: UserProgress;
  solvedToday: number;
  dailyGoalCount: number;
  onOpenDaily: () => void;
}) {
  const today = new Date();
  const dateLabel = today.toLocaleDateString(undefined, { weekday: "long", month: "long", day: "numeric" });

  return (
    <div className="grid gap-8 lg:grid-cols-[0.8fr_1.2fr] lg:items-center">
      <div>
        <p className="eyebrow">Today’s command center</p>
        <h2 className="mt-4 text-3xl font-semibold sm:text-5xl">{dateLabel}</h2>
        <p className="mt-5 leading-7 text-white/50">
          A compact preview of today’s new problem, revision, pattern refresh, and progress toward the daily ring.
        </p>
      </div>
      <div className="rounded-[2rem] border border-white/10 bg-black/68 p-5 shadow-soft backdrop-blur-2xl">
        <div className="grid gap-4 sm:grid-cols-3">
          <DailyMini label="Daily ring" value={`${Math.min(solvedToday, dailyGoalCount)}/${dailyGoalCount}`} detail={`${Math.round(percent(solvedToday, dailyGoalCount))}% complete`} />
          <DailyMini label="Week" value={`${progress.solvedThisWeek}/${progress.weeklyGoal}`} detail="weekly solved goal" />
          <DailyMini label="Streak" value={`${progress.streak}d`} detail="complete-ring streak" />
        </div>
        <div className="mt-5 grid gap-3 md:grid-cols-3">
          <DailyTask label="New" title={insights.problemOfDay.title} detail={insights.problemOfDay.difficulty} />
          <DailyTask label="Redo" title={insights.revisionOfDay.title} detail={insights.revisionOfDay.nextRevisionDate ?? "scheduled by confidence"} />
          <DailyTask label="Pattern" title={insights.patternOfDay.name} detail={insights.topicOfDay.name} />
        </div>
        <Button className="mt-5 w-full" variant="primary" onClick={onOpenDaily}>
          Open daily focus <ArrowRight size={16} />
        </Button>
      </div>
    </div>
  );
}

function DailyMini({ label, value, detail }: { label: string; value: string; detail: string }) {
  return (
    <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-4">
      <p className="text-xs uppercase tracking-[0.18em] text-white/35">{label}</p>
      <p className="mt-2 text-2xl font-semibold">{value}</p>
      <p className="mt-1 text-xs text-white/42">{detail}</p>
    </div>
  );
}

function DailyTask({ label, title, detail }: { label: string; title: string; detail: string }) {
  return (
    <div className="border-t border-white/10 pt-4">
      <Badge tone={label === "Redo" ? "amber" : label === "Pattern" ? "blue" : "green"}>{label}</Badge>
      <p className="mt-3 font-medium">{title}</p>
      <p className="mt-1 text-xs text-white/42">{detail}</p>
    </div>
  );
}

function getSolvedToday(problems: Problem[]) {
  const today = new Date().toISOString().slice(0, 10);
  return problems.filter((problem) => ["Solved", "Mastered"].includes(problem.status) && (problem.lastSolvedDate ?? problem.updatedAt?.slice(0, 10)) === today).length;
}

function FlowRow({
  icon,
  label,
  title,
  detail
}: {
  icon: React.ReactNode;
  label: string;
  title: string;
  detail: string;
}) {
  return (
    <motion.div
      whileHover={{ x: 4 }}
      className="group border-t border-white/10 py-5 transition hover:border-white/25"
    >
      <div className="flex gap-4">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white text-black">
          {icon}
        </div>
        <div>
          <p className="text-xs uppercase tracking-[0.2em] text-white/40">{label}</p>
          <p className="mt-2 text-2xl font-semibold">{title}</p>
          <p className="mt-2 text-sm leading-6 text-white/50">{detail}</p>
        </div>
      </div>
    </motion.div>
  );
}
