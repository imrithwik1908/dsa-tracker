"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Award, BarChart3, Bell, CalendarDays, CheckCircle2, Code2, Focus, Gauge, RotateCcw, Settings, Sparkles, Trophy } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ProgressBar } from "@/components/ui/progress";
import { apiRequest, AuthUser } from "@/lib/api-client";
import { getLearningInsights, toTenPointConfidence, TopicInsight } from "@/lib/insights";
import { PatternNote, Problem, UserProgress } from "@/lib/types";
import { formatMinutes, percent } from "@/lib/utils";

const emptyPattern = {
  name: "",
  description: "",
  whenToUse: "",
  keywords: "",
  templateCode: "",
  commonMistakes: "",
  mentalModel: "",
  difficultyRating: 3,
  masteryLevel: 0
};

export function PatternsLibrary({
  patterns,
  problems,
  onAddPattern,
  onUpdatePattern,
  onDeletePattern
}: {
  patterns: PatternNote[];
  problems: Problem[];
  onAddPattern: (pattern: PatternNote) => void;
  onUpdatePattern: (pattern: PatternNote) => void;
  onDeletePattern: (id: string) => void;
}) {
  const insights = getLearningInsights(problems, patterns, {
    level: 1,
    xp: 0,
    xpForNextLevel: 1,
    streak: 0,
    weeklyGoal: 1,
    solvedThisWeek: 0,
    rankTitle: "",
    badges: []
  });
  const [draft, setDraft] = useState(emptyPattern);
  const [openPattern, setOpenPattern] = useState<string | null>(null);
  const patternGroups = buildPatternGroups(problems);
  const knownPatternNames = new Set(patterns.map((pattern) => normalizeTag(pattern.name)));
  const untrackedPatternGroups = patternGroups.filter((group) => !knownPatternNames.has(normalizeTag(group.name)));

  function addPattern() {
    if (!draft.name.trim()) return;
    onAddPattern({
      id: `${draft.name.toLowerCase().replace(/[^a-z0-9]+/g, "-")}-${Date.now()}`,
      name: draft.name.trim(),
      description: draft.description,
      whenToUse: draft.whenToUse,
      keywords: splitList(draft.keywords),
      templateCode: draft.templateCode,
      exampleProblems: [],
      commonMistakes: splitList(draft.commonMistakes),
      mentalModel: draft.mentalModel,
      difficultyRating: draft.difficultyRating,
      masteryLevel: draft.masteryLevel
    });
    setDraft(emptyPattern);
  }

  return (
    <PageFrame eyebrow="Patterns library" title="Your reusable reasoning system." subtitle="Templates, mistakes, mental models, and tagged problems live together so every solve compounds.">
      <section className="rounded-[2rem] border border-white/10 bg-black/70 p-5 shadow-soft backdrop-blur-2xl">
        <details>
          <summary className="cursor-pointer list-none text-xl font-semibold">Create a new pattern</summary>
          <div className="mt-5 grid gap-3 md:grid-cols-2">
            <input className="input-shell" placeholder="Pattern name" value={draft.name} onChange={(event) => setDraft({ ...draft, name: event.target.value })} />
            <input className="input-shell" placeholder="Keywords, comma separated" value={draft.keywords} onChange={(event) => setDraft({ ...draft, keywords: event.target.value })} />
            <textarea className="min-h-24 rounded-xl border border-white/10 bg-white/[0.045] p-3 text-sm outline-none md:col-span-2" placeholder="Description" value={draft.description} onChange={(event) => setDraft({ ...draft, description: event.target.value })} />
            <textarea className="min-h-24 rounded-xl border border-white/10 bg-white/[0.045] p-3 text-sm outline-none" placeholder="When to use" value={draft.whenToUse} onChange={(event) => setDraft({ ...draft, whenToUse: event.target.value })} />
            <textarea className="min-h-24 rounded-xl border border-white/10 bg-white/[0.045] p-3 text-sm outline-none" placeholder="Mental model" value={draft.mentalModel} onChange={(event) => setDraft({ ...draft, mentalModel: event.target.value })} />
            <textarea className="min-h-36 rounded-xl border border-white/10 bg-black/60 p-3 font-mono text-xs outline-none md:col-span-2" placeholder="Template code" value={draft.templateCode} onChange={(event) => setDraft({ ...draft, templateCode: event.target.value })} />
            <input className="input-shell" placeholder="Common mistakes, comma separated" value={draft.commonMistakes} onChange={(event) => setDraft({ ...draft, commonMistakes: event.target.value })} />
            <Button variant="primary" onClick={addPattern}>Add pattern</Button>
          </div>
        </details>
      </section>
      <div className="space-y-8">
        {patterns.map((pattern, index) => {
          const examples = problems.filter((problem) => hasTag(problem.patterns, pattern.name) || hasTag(problem.topics, pattern.name));
          const mastery = insights.patternMastery.find((item) => item.name === pattern.name);
          const masteryScore = mastery?.mastery ?? pattern.masteryLevel;
          const isOpen = openPattern === pattern.id;
          return (
            <motion.section key={pattern.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: index * 0.05 }} className="border-t border-white/10 py-8">
              <div className="grid gap-8 lg:grid-cols-[0.8fr_1.2fr]">
                <div>
                  <Badge tone={masteryScore > 60 ? "green" : "blue"}>{masteryScore}% calculated mastery</Badge>
                  <h2 className="mt-4 text-3xl font-semibold">{pattern.name}</h2>
                  <p className="mt-4 leading-7 text-white/50">{pattern.description}</p>
                  <ProgressBar className="mt-6" value={masteryScore} tone={masteryScore > 60 ? "green" : "blue"} />
                  <p className="mt-3 text-xs leading-5 text-white/40">
                    Formula: avg confidence x 6 + solved ratio x 25 + coverage bonus. Tagged problems: {mastery?.taggedProblems ?? 0}.
                  </p>
                  <div className="mt-5 flex gap-2">
                    <Button size="sm" onClick={() => setOpenPattern(isOpen ? null : pattern.id)}>
                      {isOpen ? "Hide problems" : `View ${examples.length} problem${examples.length === 1 ? "" : "s"}`}
                    </Button>
                    <Button size="sm" variant="ghost" onClick={() => onDeletePattern(pattern.id)}>Delete</Button>
                  </div>
                  {isOpen ? <PatternProblemList problems={examples} /> : null}
                </div>
                <div className="grid gap-5 md:grid-cols-2">
                  <PatternInlineEditor pattern={pattern} onUpdatePattern={onUpdatePattern} />
                  <KnowledgeBlock title="When to use" body={pattern.whenToUse} />
                  <KnowledgeBlock title="Mental model" body={pattern.mentalModel} />
                  <KnowledgeBlock title="Keywords" body={pattern.keywords.join(", ")} />
                  <KnowledgeBlock title="Common mistakes" body={pattern.commonMistakes.join(" · ")} />
                  <pre className="md:col-span-2 overflow-x-auto rounded-[1.5rem] border border-white/10 bg-black/72 p-5 font-mono text-xs leading-6 text-white/70">
                    <code>{pattern.templateCode}</code>
                  </pre>
                  <div className="md:col-span-2 flex flex-wrap gap-2">
                    {examples.map((problem) => problem.title).slice(0, 5).map((example) => (
                      <Badge key={example}>{example}</Badge>
                    ))}
                  </div>
                </div>
              </div>
            </motion.section>
          );
        })}
      </div>
      {untrackedPatternGroups.length ? (
        <section className="border-t border-white/10 py-8">
          <p className="eyebrow">Pattern tags from problems</p>
          <h2 className="mt-4 text-3xl font-semibold">Groups created by comma-separated tags.</h2>
          <div className="mt-6 grid gap-4 md:grid-cols-2">
            {untrackedPatternGroups.map((group) => (
              <div key={group.name} className="rounded-[1.5rem] border border-white/10 bg-black/55 p-5">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-xl font-semibold">{group.name}</p>
                    <p className="mt-1 text-sm text-white/42">{group.problems.length} tagged problem{group.problems.length === 1 ? "" : "s"}</p>
                  </div>
                  <Badge tone="blue">tag</Badge>
                </div>
                <PatternProblemList problems={group.problems} compact />
              </div>
            ))}
          </div>
        </section>
      ) : null}
    </PageFrame>
  );
}

function PatternProblemList({ problems, compact = false }: { problems: Problem[]; compact?: boolean }) {
  if (!problems.length) {
    return <p className="mt-5 text-sm leading-6 text-white/45">No problems are tagged with this pattern yet.</p>;
  }

  return (
    <div className={compact ? "mt-4 space-y-3" : "mt-5 space-y-3"}>
      {problems.map((problem) => (
        <div key={problem.id} className="rounded-2xl border border-white/10 bg-white/[0.03] p-4">
          <div className="flex flex-wrap items-center gap-2">
            <p className="font-medium">{problem.title}</p>
            <Badge tone={problem.difficulty === "Easy" ? "green" : problem.difficulty === "Medium" ? "amber" : "red"}>{problem.difficulty}</Badge>
            <Badge tone={toTenPointConfidence(problem.confidence) >= 8 ? "green" : "amber"}>{toTenPointConfidence(problem.confidence)}/10</Badge>
          </div>
          <p className="mt-2 text-xs leading-5 text-white/42">
            {problem.status} · {problem.patterns.join(", ") || "No pattern tags"} · next {problem.nextRevisionDate ?? "unscheduled"}
          </p>
        </div>
      ))}
    </div>
  );
}

function buildPatternGroups(problems: Problem[]) {
  const groups = new Map<string, { name: string; problems: Problem[] }>();
  problems.forEach((problem) => {
    problem.patterns.forEach((pattern) => {
      const key = normalizeTag(pattern);
      if (!key) return;
      const current = groups.get(key) ?? { name: pattern.trim(), problems: [] };
      current.problems.push(problem);
      groups.set(key, current);
    });
  });
  return [...groups.values()].sort((a, b) => b.problems.length - a.problems.length || a.name.localeCompare(b.name));
}

function hasTag(tags: string[], tag: string) {
  const target = normalizeTag(tag);
  return tags.some((item) => normalizeTag(item) === target);
}

function normalizeTag(tag: string) {
  return tag.trim().toLowerCase();
}

export function RevisionPage({
  problems,
  patterns,
  progress,
  onUpdateProblem
}: {
  problems: Problem[];
  patterns: PatternNote[];
  progress: UserProgress;
  onUpdateProblem: (problem: Problem) => void;
}) {
  const insights = getLearningInsights(problems, patterns, progress);
  const [emailStatus, setEmailStatus] = useState("");
  const queue = [
    ...insights.overdue,
    ...insights.due.filter((problem) => !insights.overdue.some((item) => item.id === problem.id)),
    ...insights.lowConfidence.filter((problem) => !insights.due.some((item) => item.id === problem.id)),
    ...insights.soon
  ].slice(0, 10);

  async function sendReminderEmail() {
    setEmailStatus("Preparing reminder email...");
    try {
      const result = await apiRequest<{ sent: boolean; message: string }>("/api/reminders/email", {
        method: "POST",
        body: JSON.stringify({ email: "sairithwikreddy.chirra@gmail.com" })
      });
      setEmailStatus(result.message);
    } catch (error) {
      setEmailStatus(error instanceof Error ? error.message : "Could not send reminder email.");
    }
  }

  return (
    <PageFrame eyebrow="Revision" title="Spaced repetition without the clutter." subtitle="Due work, low-confidence problems, and scheduled refreshes are pulled into one calm review lane.">
      <div className="grid gap-8 lg:grid-cols-[0.7fr_1.3fr]">
        <div className="space-y-5">
          <Signal label="Overdue" value={insights.overdue.length} />
          <Signal label="Due today" value={insights.due.length} />
          <Signal label="Low confidence" value={insights.lowConfidence.length} />
          <Signal label="Revision load" value={`${insights.revisionLoad}%`} />
        </div>
        <div className="space-y-2">
          <div className="mb-5 rounded-[1.5rem] border border-white/10 bg-white/[0.035] p-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <Bell size={18} className="text-calm-amber" />
                <p className="font-medium">Reminder logic</p>
              </div>
              <Button size="sm" onClick={sendReminderEmail}>Email reminders</Button>
            </div>
            <p className="mt-3 text-sm leading-6 text-white/50">
              Low confidence stays close, reviewed problems move one week out, and overdue items jump ahead of new work.
            </p>
            {emailStatus ? <p className="mt-3 text-xs leading-5 text-white/45">{emailStatus}</p> : null}
          </div>
          {queue.map((problem, index) => (
            <div key={problem.id} className="grid gap-4 border-t border-white/10 py-5 md:grid-cols-[44px_1fr_auto] md:items-center">
              <span className="font-mono text-xs text-white/30">{String(index + 1).padStart(2, "0")}</span>
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <p className="text-2xl font-semibold">{problem.title}</p>
                  <Badge tone={isOverdue(problem.nextRevisionDate) ? "red" : toTenPointConfidence(problem.confidence) < 8 ? "amber" : "blue"}>
                    {revisionLabel(problem)}
                  </Badge>
                </div>
                <p className="mt-2 text-sm leading-6 text-white/50">
                  {problem.mistakes || problem.hints || "Refresh the invariant, then solve from memory."}
                </p>
                <p className="mt-2 text-xs text-white/40">
                  Next review: {problem.nextRevisionDate ?? "not scheduled"} · confidence {toTenPointConfidence(problem.confidence)}/10 · {problem.revisionCount} reviews
                </p>
              </div>
              <Button onClick={() => onUpdateProblem(scheduleReviewedProblem(problem))}>
                Reviewed
              </Button>
            </div>
          ))}
        </div>
      </div>
    </PageFrame>
  );
}

export function AnalyticsPage({ problems, patterns, progress }: { problems: Problem[]; patterns: PatternNote[]; progress: UserProgress }) {
  const insights = getLearningInsights(problems, patterns, progress);
  const solved = problems.filter((problem) => ["Solved", "Mastered"].includes(problem.status));
  const topicCounts = countBy(problems.flatMap((problem) => problem.topics));
  const patternCounts = countBy(problems.flatMap((problem) => problem.patterns));
  const maxTopic = Math.max(...Object.values(topicCounts), 1);
  const maxPattern = Math.max(...Object.values(patternCounts), 1);
  const easy = solved.filter((problem) => problem.difficulty === "Easy").length;
  const medium = solved.filter((problem) => problem.difficulty === "Medium").length;
  const hard = solved.filter((problem) => problem.difficulty === "Hard").length;
  const minutes = problems.reduce((sum, problem) => sum + problem.timeSpentMinutes, 0);
  const maxTopicTime = Math.max(...insights.topicStats.map((topic) => topic.timeSpent), 1);

  if (problems.length === 0 && patterns.length === 0) {
    return (
      <PageFrame
        eyebrow="Analytics"
        title="Analytics will wake up after your first log."
        subtitle="This account is empty, so there is nothing honest to chart yet. Add a problem, tag a pattern, and log confidence to generate meaningful analytics."
      >
        <div className="grid gap-6 lg:grid-cols-3">
          <EmptyAnalyticsStep title="1. Add a problem" detail="Create a real problem record from the Problems page." />
          <EmptyAnalyticsStep title="2. Tag a pattern" detail="Use tags like Sliding Window, DFS, Prefix Sum, or DP." />
          <EmptyAnalyticsStep title="3. Log confidence" detail="Save a 1-10 confidence score when you finish." />
        </div>
      </PageFrame>
    );
  }

  return (
    <PageFrame eyebrow="Analytics" title="A readable pulse on your preparation." subtitle="Minimal charts for topic coverage, difficulty balance, confidence, streak, and invested time.">
      <div className="grid gap-8 lg:grid-cols-4">
        <MetricPanel icon={<Gauge size={18} />} label="Readiness" value={`${insights.readinessScore}%`} detail="Solved count, streak, confidence, and revision drag." />
        <MetricPanel icon={<RotateCcw size={18} />} label="Revision load" value={`${insights.revisionLoad}%`} detail="Due, soon, and low-confidence pressure." />
        <MetricPanel icon={<Sparkles size={18} />} label="Problem of day" value={insights.problemOfDay.title} detail={insights.problemOfDay.difficulty} />
        <MetricPanel icon={<Bell size={18} />} label="Topic of day" value={insights.topicOfDay.name} detail={`${insights.topicOfDay.readiness}% readiness`} />
      </div>

      <div className="mt-12 grid gap-10 lg:grid-cols-[0.75fr_1.25fr]">
        <section className="border-t border-white/10 py-7">
          <h2 className="text-2xl font-semibold">Difficulty mix</h2>
          <DonutChart
            easy={easy}
            medium={medium}
            hard={hard}
          />
        </section>
        <section className="border-t border-white/10 py-7">
          <h2 className="text-2xl font-semibold">Solved progress line</h2>
          <ProgressLineChart problems={problems} />
        </section>
        <section className="border-t border-white/10 py-7 lg:col-span-2">
          <h2 className="text-2xl font-semibold">Revision heat strip</h2>
          <RevisionHeatStrip problems={problems} />
        </section>
      </div>

      <div className="mt-12 grid gap-10 lg:grid-cols-2">
        <section className="border-t border-white/10 py-7">
          <h2 className="text-2xl font-semibold">Topic distribution</h2>
          <div className="mt-7 space-y-5">
            {Object.entries(topicCounts).map(([topic, count]) => (
              <div key={topic}>
                <div className="mb-2 flex justify-between text-sm text-white/50">
                  <span>{topic}</span>
                  <span>{count}</span>
                </div>
                <ProgressBar value={percent(count, maxTopic)} tone="blue" />
              </div>
            ))}
          </div>
        </section>
        <section className="border-t border-white/10 py-7">
          <h2 className="text-2xl font-semibold">Pattern coverage</h2>
          <div className="mt-7 space-y-5">
            {Object.entries(patternCounts).map(([pattern, count]) => (
              <div key={pattern}>
                <div className="mb-2 flex justify-between text-sm text-white/50">
                  <span>{pattern}</span>
                  <span>{count}</span>
                </div>
                <ProgressBar value={percent(count, maxPattern)} tone="green" />
              </div>
            ))}
          </div>
        </section>
        <section className="border-t border-white/10 py-7">
          <h2 className="text-2xl font-semibold">Difficulty balance</h2>
          <div className="mt-8 flex h-64 items-end gap-4">
            <Bar label="Easy" value={easy} total={Math.max(easy, medium, hard, 1)} tone="bg-calm-green" />
            <Bar label="Medium" value={medium} total={Math.max(easy, medium, hard, 1)} tone="bg-calm-amber" />
            <Bar label="Hard" value={hard} total={Math.max(easy, medium, hard, 1)} tone="bg-red-200" />
          </div>
        </section>
        <section className="border-t border-white/10 py-7">
          <h2 className="text-2xl font-semibold">Confidence by pattern</h2>
          <div className="mt-7 space-y-5">
            {patterns.map((pattern) => (
              <div key={pattern.id}>
                <div className="mb-2 flex justify-between text-sm text-white/50">
                  <span>{pattern.name}</span>
                  <span>{pattern.masteryLevel}%</span>
                </div>
                <ProgressBar value={pattern.masteryLevel} tone={pattern.masteryLevel > 60 ? "green" : "amber"} />
              </div>
            ))}
          </div>
        </section>
        <section className="border-t border-white/10 py-7">
          <h2 className="text-2xl font-semibold">Time by topic</h2>
          <div className="mt-7 space-y-5">
            {insights.topicStats.map((topic) => (
              <div key={topic.name}>
                <div className="mb-2 flex justify-between text-sm text-white/50">
                  <span>{topic.name}</span>
                  <span>{formatMinutes(topic.timeSpent)}</span>
                </div>
                <ProgressBar value={percent(topic.timeSpent, maxTopicTime)} tone="amber" />
              </div>
            ))}
          </div>
        </section>
        <section className="border-t border-white/10 py-7">
          <h2 className="text-2xl font-semibold">Weakest topics</h2>
          <div className="mt-7 space-y-4">
            {insights.weakestTopics.map((topic) => <TopicRow key={topic.name} topic={topic} />)}
          </div>
        </section>
        <section className="border-t border-white/10 py-7">
          <h2 className="text-2xl font-semibold">Strongest topics</h2>
          <div className="mt-7 space-y-4">
            {insights.strongestTopics.map((topic) => <TopicRow key={topic.name} topic={topic} />)}
          </div>
        </section>
        <section className="border-t border-white/10 py-7">
          <h2 className="text-2xl font-semibold">Comeback problems</h2>
          <div className="mt-7 space-y-4">
            {insights.comebackProblems.slice(0, 4).map((problem) => (
              <div key={problem.id} className="border-t border-white/10 pt-4">
                <p className="font-medium">{problem.title}</p>
                <p className="mt-1 text-sm text-white/45">{problem.attempts} attempts · confidence {toTenPointConfidence(problem.confidence)}/10 · {problem.mistakes || problem.notes}</p>
              </div>
            ))}
          </div>
        </section>
        <section className="border-t border-white/10 py-7">
          <h2 className="text-2xl font-semibold">Readiness signals</h2>
          <div className="mt-7 grid grid-cols-2 gap-x-8 gap-y-6">
            <Signal label="Solved" value={solved.length} />
            <Signal label="Streak" value={`${progress.streak}d`} />
            <Signal label="XP" value={progress.xp} />
            <Signal label="Time" value={formatMinutes(minutes)} />
          </div>
        </section>
      </div>
    </PageFrame>
  );
}

function EmptyAnalyticsStep({ title, detail }: { title: string; detail: string }) {
  return (
    <div className="rounded-[1.5rem] border border-white/10 bg-white/[0.035] p-5">
      <p className="text-xl font-semibold">{title}</p>
      <p className="mt-2 text-sm leading-6 text-white/50">{detail}</p>
    </div>
  );
}

export function DailyFocusPage({ problems, patterns, progress, onOpenProblems }: { problems: Problem[]; patterns: PatternNote[]; progress: UserProgress; onOpenProblems: () => void }) {
  const insights = getLearningInsights(problems, patterns, progress);
  const newProblem = insights.problemOfDay;
  const revision = insights.revisionOfDay;
  const pattern = insights.patternOfDay;

  return (
    <PageFrame eyebrow="Daily focus" title="One session. Three clean moves." subtitle="A focused lane for today: one new problem, one revision, one pattern refresh.">
      <div className="grid gap-8 lg:grid-cols-[1fr_0.8fr]">
        <div className="space-y-4">
          <FocusItem icon={<Sparkles size={18} />} label="New problem" title={newProblem.title} detail={`${newProblem.difficulty} · ${newProblem.topics.join(", ")}`} />
          <FocusItem icon={<RotateCcw size={18} />} label="Revision" title={revision.title} detail={revision.mistakes || "Solve again without looking at the old code."} />
          <FocusItem icon={<Code2 size={18} />} label="Pattern review" title={pattern.name} detail={pattern.mentalModel} />
          <FocusItem icon={<Gauge size={18} />} label="Readiness repair" title={insights.topicOfDay.name} detail={`${insights.topicOfDay.readiness}% readiness · focus on confidence before volume.`} />
        </div>
        <div className="rounded-[2rem] border border-white/10 bg-white/[0.04] p-6 backdrop-blur-2xl">
          <p className="eyebrow">Session checklist</p>
          <div className="mt-6 space-y-4">
            {["Solve from memory first", "Write the invariant", "Log the mistake", "Schedule revision"].map((item) => (
              <div key={item} className="flex items-center gap-3 border-t border-white/10 pt-4">
                <CheckCircle2 size={18} className="text-calm-green" />
                <span className="text-white/70">{item}</span>
              </div>
            ))}
          </div>
          <ProgressBar className="mt-8" value={percent(progress.solvedThisWeek, progress.weeklyGoal)} tone="green" />
          <div className="mt-6 rounded-2xl border border-white/10 bg-black/40 p-4">
            <p className="text-sm font-medium">Suggested order</p>
            <p className="mt-2 text-sm leading-6 text-white/50">
              {insights.plan.map((item) => item.kind).join(" → ")}
            </p>
          </div>
          <Button className="mt-6 w-full" variant="primary" onClick={onOpenProblems}>Start session</Button>
        </div>
      </div>
    </PageFrame>
  );
}

export function SettingsPage({
  user,
  onUpdateSettings
}: {
  user: AuthUser;
  onUpdateSettings: (profile: NonNullable<AuthUser["profile"]>) => Promise<void>;
}) {
  const [dailyGoalCount, setDailyGoalCount] = useState(user.profile?.dailyGoalCount ?? 1);
  const [dailyGoalMinutes, setDailyGoalMinutes] = useState(user.profile?.dailyGoalMinutes ?? 45);
  const [reminderEmail, setReminderEmail] = useState(user.profile?.reminderEmail ?? "sairithwikreddy.chirra@gmail.com");
  const [reminderCadence, setReminderCadence] = useState<"off" | "daily" | "twice-daily">(user.profile?.reminderCadence ?? "daily");
  const [status, setStatus] = useState("");

  async function saveSettings() {
    setStatus("Saving settings...");
    await onUpdateSettings({ dailyGoalCount, dailyGoalMinutes, reminderEmail, reminderCadence });
    setStatus("Settings saved. Calendar rings and reminders now use this goal.");
  }

  return (
    <PageFrame eyebrow="Settings" title="MongoDB-backed and account-scoped." subtitle="Your problems, patterns, snippets, confidence scores, and revision schedule are stored behind your signed-in account.">
      <section className="rounded-[2rem] border border-white/10 bg-black/68 p-5 shadow-soft backdrop-blur-2xl">
        <h2 className="text-2xl font-semibold">Calendar and reminders</h2>
        <div className="mt-5 grid gap-4 md:grid-cols-2">
          <label>
            <span className="text-sm text-white/50">Daily goal count</span>
            <input className="input-shell mt-2 w-full" type="number" min={1} max={12} value={dailyGoalCount} onChange={(event) => setDailyGoalCount(Number(event.target.value))} />
          </label>
          <label>
            <span className="text-sm text-white/50">Daily goal minutes</span>
            <input className="input-shell mt-2 w-full" type="number" min={10} max={240} value={dailyGoalMinutes} onChange={(event) => setDailyGoalMinutes(Number(event.target.value))} />
          </label>
          <label>
            <span className="text-sm text-white/50">Reminder email</span>
            <input className="input-shell mt-2 w-full" value={reminderEmail} onChange={(event) => setReminderEmail(event.target.value)} />
          </label>
          <label>
            <span className="text-sm text-white/50">Automated reminder cadence</span>
            <select className="input-shell mt-2 w-full" value={reminderCadence} onChange={(event) => setReminderCadence(event.target.value as typeof reminderCadence)}>
              <option value="off">Off</option>
              <option value="daily">Daily</option>
              <option value="twice-daily">Twice daily</option>
            </select>
          </label>
        </div>
        <div className="mt-5 flex flex-wrap items-center gap-3">
          <Button variant="primary" onClick={saveSettings}>Save settings</Button>
          {status ? <p className="text-sm text-white/45">{status}</p> : null}
        </div>
      </section>

      <div className="mt-10 grid gap-8 lg:grid-cols-3">
        <SettingsLine icon={<Settings size={18} />} title="Storage" detail="MongoDB collections are scoped by user id." />
        <SettingsLine icon={<CalendarDays size={18} />} title="Revision rules" detail="Below 8/10 confidence schedules redo in 9 days." />
        <SettingsLine icon={<BarChart3 size={18} />} title="Analytics" detail="Charts are derived from your saved database records." />
      </div>
    </PageFrame>
  );
}

export function ProfilePage({ progress, problems }: { progress: UserProgress; problems: Problem[] }) {
  const solved = problems.filter((problem) => ["Solved", "Mastered"].includes(problem.status));
  const revisions = problems.reduce((sum, problem) => sum + problem.revisionCount, 0);
  const nextLevelStart = Math.max(0, (progress.level - 1) * 120);
  const currentLevelXp = Math.max(0, progress.xp - nextLevelStart);
  const currentLevelNeeded = Math.max(120, progress.xpForNextLevel - nextLevelStart);

  return (
    <PageFrame
      eyebrow="Profile"
      title="Level guide and growth path."
      subtitle="Your level is no longer decorative: XP comes from solved problems, mastered problems, and revision work saved in your account."
    >
      <div className="grid gap-10 lg:grid-cols-[0.8fr_1.2fr]">
        <section className="rounded-[2rem] border border-white/10 bg-black/72 p-6 shadow-soft backdrop-blur-2xl">
          <div className="flex items-start justify-between gap-4">
            <div>
              <Badge tone="amber">Level {progress.level}</Badge>
              <h2 className="mt-4 text-4xl font-semibold">{progress.rankTitle}</h2>
              <p className="mt-3 text-sm leading-6 text-white/50">
                {progress.xp} XP total · {solved.length} solved · {revisions} revisions
              </p>
            </div>
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-white text-black">
              <Trophy size={20} />
            </div>
          </div>
          <ProgressBar className="mt-8 h-3" value={percent(currentLevelXp, currentLevelNeeded)} tone="amber" />
          <p className="mt-3 text-sm text-white/45">
            {currentLevelXp}/{currentLevelNeeded} XP toward the next level
          </p>
          <div className="mt-8 grid grid-cols-3 divide-x divide-white/10 border-t border-white/10 pt-5">
            <ProfileStat label="Streak" value={`${progress.streak}d`} />
            <ProfileStat label="Week" value={`${progress.solvedThisWeek}/${progress.weeklyGoal}`} />
            <ProfileStat label="Badges" value={progress.badges.length} />
          </div>
        </section>

        <section className="rounded-[2rem] border border-white/10 bg-black/66 p-6 shadow-soft backdrop-blur-2xl">
          <h2 className="text-2xl font-semibold">How XP works</h2>
          <div className="mt-6 grid gap-3 sm:grid-cols-2">
            <XpRule title="Easy solved" value="+10 XP" />
            <XpRule title="Medium solved" value="+25 XP" />
            <XpRule title="Hard solved" value="+50 XP" />
            <XpRule title="Mastered bonus" value="+20 XP" />
            <XpRule title="Each revision" value="+5 XP" />
            <XpRule title="Next level" value="120 XP steps" />
          </div>

          <h2 className="mt-10 max-w-full text-2xl font-semibold leading-tight">Rank ladder</h2>
          <div className="mt-6 space-y-1 overflow-hidden">
            {[
              ["Level 1", "Beginner", "Create real records and learn your workflow."],
              ["Level 5", "Pattern Seeker", "Start connecting problems by repeated pattern tags."],
              ["Level 10", "Problem Solver", "Build a stable review loop and confidence history."],
              ["Level 20", "DSA Warrior", "Comfortable across common interview topics."],
              ["Level 30", "Algorithm Architect", "Strong recall plus clean explanations."],
              ["Level 50", "Interview Beast", "High-volume, revised, interview-ready system."]
            ].map(([level, title, detail]) => (
              <div key={level} className="grid min-w-0 gap-4 border-t border-white/10 py-5 sm:grid-cols-[88px_minmax(0,1fr)] sm:items-start">
                <span className="inline-flex h-9 w-fit max-w-full items-center rounded-full border border-calm-blue/20 bg-calm-blue/10 px-3 text-sm font-semibold leading-none text-calm-blue">
                  {level}
                </span>
                <div className="min-w-0">
                  <p className="break-words text-lg font-semibold leading-tight sm:text-xl">{title}</p>
                  <p className="mt-1 text-sm leading-6 text-white/50">{detail}</p>
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>

      <section className="mt-12 border-t border-white/10 py-8">
        <div className="flex items-center gap-3">
          <Award size={18} className="text-calm-green" />
          <h2 className="text-2xl font-semibold">Unlocked badges</h2>
        </div>
        {progress.badges.length === 0 ? (
          <p className="mt-4 text-white/50">No badges yet. Solve your first problem to unlock the first one.</p>
        ) : (
          <div className="mt-6 grid gap-4 md:grid-cols-3">
            {progress.badges.map((badge) => (
              <div key={badge.id} className="rounded-2xl border border-white/10 bg-white/[0.035] p-5">
                <p className="font-medium">{badge.name}</p>
                <p className="mt-2 text-sm leading-6 text-white/50">{badge.description}</p>
              </div>
            ))}
          </div>
        )}
      </section>
    </PageFrame>
  );
}

function ProfileStat({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="px-4 first:pl-0 last:pr-0">
      <p className="text-2xl font-semibold">{value}</p>
      <p className="mt-1 text-xs text-white/40">{label}</p>
    </div>
  );
}

function XpRule({ title, value }: { title: string; value: string }) {
  return (
    <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-4">
      <p className="text-sm text-white/45">{title}</p>
      <p className="mt-2 text-2xl font-semibold">{value}</p>
    </div>
  );
}

function PageFrame({ eyebrow, title, subtitle, children }: { eyebrow: string; title: string; subtitle: string; children: React.ReactNode }) {
  return (
    <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.45 }}>
      <section className="py-8 sm:py-12">
        <p className="eyebrow">{eyebrow}</p>
        <h1 className="mt-4 max-w-5xl text-5xl font-semibold leading-[0.98] tracking-normal sm:text-7xl">{title}</h1>
        <p className="mt-6 max-w-3xl text-lg leading-8 text-white/60">{subtitle}</p>
      </section>
      <section className="flow-section">{children}</section>
    </motion.div>
  );
}

function KnowledgeBlock({ title, body }: { title: string; body: string }) {
  return (
    <div className="border-t border-white/10 pt-4">
      <p className="text-sm font-medium text-white/70">{title}</p>
      <p className="mt-2 text-sm leading-6 text-white/50">{body}</p>
    </div>
  );
}

function PatternInlineEditor({
  pattern,
  onUpdatePattern
}: {
  pattern: PatternNote;
  onUpdatePattern: (pattern: PatternNote) => void;
}) {
  return (
    <details className="rounded-2xl border border-white/10 bg-white/[0.025] p-4 md:col-span-2">
      <summary className="cursor-pointer list-none text-sm font-medium">Edit pattern</summary>
      <div className="mt-4 grid gap-3 md:grid-cols-2">
        <input className="input-shell" value={pattern.name} onChange={(event) => onUpdatePattern({ ...pattern, name: event.target.value })} />
        <input className="input-shell" value={pattern.keywords.join(", ")} onChange={(event) => onUpdatePattern({ ...pattern, keywords: splitList(event.target.value) })} />
        <textarea className="min-h-24 rounded-xl border border-white/10 bg-white/[0.045] p-3 text-sm outline-none md:col-span-2" value={pattern.description} onChange={(event) => onUpdatePattern({ ...pattern, description: event.target.value })} />
        <textarea className="min-h-24 rounded-xl border border-white/10 bg-white/[0.045] p-3 text-sm outline-none" value={pattern.whenToUse} onChange={(event) => onUpdatePattern({ ...pattern, whenToUse: event.target.value })} />
        <textarea className="min-h-24 rounded-xl border border-white/10 bg-white/[0.045] p-3 text-sm outline-none" value={pattern.mentalModel} onChange={(event) => onUpdatePattern({ ...pattern, mentalModel: event.target.value })} />
        <textarea className="min-h-36 rounded-xl border border-white/10 bg-black/60 p-3 font-mono text-xs outline-none md:col-span-2" value={pattern.templateCode} onChange={(event) => onUpdatePattern({ ...pattern, templateCode: event.target.value })} />
        <input className="input-shell" value={pattern.commonMistakes.join(", ")} onChange={(event) => onUpdatePattern({ ...pattern, commonMistakes: splitList(event.target.value) })} />
        <label>
          <span className="text-xs text-white/40">Difficulty rating</span>
          <input className="input-shell mt-2 w-full" type="number" min={1} max={5} value={pattern.difficultyRating} onChange={(event) => onUpdatePattern({ ...pattern, difficultyRating: Number(event.target.value) })} />
        </label>
      </div>
    </details>
  );
}

function Signal({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="border-t border-white/10 py-5">
      <p className="text-4xl font-semibold">{value}</p>
      <p className="mt-2 text-sm text-white/40">{label}</p>
    </div>
  );
}

function MetricPanel({ icon, label, value, detail }: { icon: React.ReactNode; label: string; value: string | number; detail: string }) {
  return (
    <div className="border-t border-white/10 py-5">
      <div className="flex h-10 w-10 items-center justify-center rounded-full bg-white text-black">{icon}</div>
      <p className="mt-5 text-sm text-white/40">{label}</p>
      <p className="mt-2 text-2xl font-semibold leading-tight">{value}</p>
      <p className="mt-2 text-sm leading-6 text-white/45">{detail}</p>
    </div>
  );
}

function TopicRow({ topic }: { topic: TopicInsight }) {
  return (
    <div className="border-t border-white/10 pt-4">
      <div className="mb-2 flex justify-between gap-4">
        <div>
          <p className="font-medium">{topic.name}</p>
          <p className="mt-1 text-xs text-white/40">{topic.solved}/{topic.total} solved · confidence {topic.confidence}/10</p>
        </div>
        <span className="text-sm text-white/50">{topic.readiness}%</span>
      </div>
      <ProgressBar value={topic.readiness} tone={topic.readiness > 70 ? "green" : topic.readiness > 45 ? "amber" : "blue"} />
    </div>
  );
}

function DonutChart({ easy, medium, hard }: { easy: number; medium: number; hard: number }) {
  const actualTotal = easy + medium + hard;
  const total = Math.max(actualTotal, 1);
  const easyDeg = actualTotal ? (easy / total) * 360 : 120;
  const mediumDeg = actualTotal ? easyDeg + (medium / total) * 360 : 240;

  return (
    <div className="mt-8 flex flex-col items-center gap-6">
      <div
        className="relative h-56 w-56 rounded-full"
        style={{
          background: `conic-gradient(#9bd8b4 0deg ${easyDeg}deg, #e2be7d ${easyDeg}deg ${mediumDeg}deg, #fecaca ${mediumDeg}deg 360deg)`
        }}
      >
        <div className="absolute inset-8 rounded-full border border-white/10 bg-black" />
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-4xl font-semibold">{actualTotal}</span>
          <span className="text-xs text-white/40">solved</span>
        </div>
      </div>
      <div className="grid w-full grid-cols-3 gap-3 text-center text-sm">
        <Legend label="Easy" value={easy} color="bg-calm-green" />
        <Legend label="Medium" value={medium} color="bg-calm-amber" />
        <Legend label="Hard" value={hard} color="bg-red-200" />
      </div>
    </div>
  );
}

function Legend({ label, value, color }: { label: string; value: number; color: string }) {
  return (
    <div className="rounded-2xl border border-white/10 bg-white/[0.035] p-3">
      <span className={`mx-auto block h-2 w-8 rounded-full ${color}`} />
      <p className="mt-2 font-medium">{value}</p>
      <p className="text-xs text-white/40">{label}</p>
    </div>
  );
}

function ProgressLineChart({ problems }: { problems: Problem[] }) {
  const solvedDates = problems
    .filter((problem) => ["Solved", "Mastered"].includes(problem.status) && problem.lastSolvedDate)
    .map((problem) => problem.lastSolvedDate as string)
    .sort();
  const points = solvedDates.length
    ? solvedDates.map((date, index) => ({ label: date.slice(5), value: index + 1 }))
    : problems.map((problem, index) => ({ label: problem.createdAt.slice(5), value: index + 1 }));
  const maxValue = Math.max(...points.map((point) => point.value), 1);
  const path = points.length
    ? points
        .map((point, index) => {
          const x = points.length === 1 ? 50 : (index / (points.length - 1)) * 100;
          const y = 100 - (point.value / maxValue) * 82 - 8;
          return `${index === 0 ? "M" : "L"} ${x} ${y}`;
        })
        .join(" ")
    : "";

  return (
    <div className="mt-8 rounded-[1.5rem] border border-white/10 bg-white/[0.025] p-5">
      <svg viewBox="0 0 100 100" className="h-64 w-full overflow-visible">
        <defs>
          <linearGradient id="lineGradient" x1="0" x2="1" y1="0" y2="0">
            <stop offset="0%" stopColor="#8fb7ff" />
            <stop offset="100%" stopColor="#9bd8b4" />
          </linearGradient>
        </defs>
        {[20, 40, 60, 80].map((line) => (
          <line key={line} x1="0" x2="100" y1={line} y2={line} stroke="rgba(255,255,255,0.08)" strokeWidth="0.4" />
        ))}
        {path ? <path d={path} fill="none" stroke="url(#lineGradient)" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" /> : null}
        {points.map((point, index) => {
          const x = points.length === 1 ? 50 : (index / (points.length - 1)) * 100;
          const y = 100 - (point.value / maxValue) * 82 - 8;
          return <circle key={`${point.label}-${index}`} cx={x} cy={y} r="2.2" fill="white" />;
        })}
      </svg>
      <div className="mt-4 flex items-center justify-between text-xs text-white/40">
        <span>{points[0]?.label ?? "start"}</span>
        <span>{points.length ? `${maxValue} logged` : "No logs yet"}</span>
        <span>{points[points.length - 1]?.label ?? "now"}</span>
      </div>
    </div>
  );
}

function RevisionHeatStrip({ problems }: { problems: Problem[] }) {
  return (
    <div className="mt-8 grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
      {problems.map((problem) => {
        const confidence = toTenPointConfidence(problem.confidence);
        const tone = isOverdue(problem.nextRevisionDate)
          ? "bg-red-200/80"
          : confidence < 8
            ? "bg-calm-amber/80"
            : "bg-calm-green/70";
        return (
          <div key={problem.id} className="rounded-2xl border border-white/10 bg-white/[0.03] p-3">
            <div className={`h-2 rounded-full ${tone}`} />
            <p className="mt-3 truncate text-sm font-medium">{problem.title}</p>
            <p className="mt-1 text-xs text-white/40">{problem.nextRevisionDate ?? "unscheduled"} · {confidence}/10</p>
          </div>
        );
      })}
    </div>
  );
}

function Bar({ label, value, total, tone }: { label: string; value: number; total: number; tone: string }) {
  return (
    <div className="flex flex-1 flex-col items-center gap-3">
      <div className="flex h-52 w-full items-end rounded-full bg-white/[0.045] p-1">
        <motion.div
          initial={{ height: 0 }}
          animate={{ height: `${Math.max(8, percent(value, total))}%` }}
          className={`w-full rounded-full ${tone}`}
        />
      </div>
      <span className="text-sm text-white/50">{label}</span>
      <span className="font-medium">{value}</span>
    </div>
  );
}

function FocusItem({ icon, label, title, detail }: { icon: React.ReactNode; label: string; title: string; detail: string }) {
  return (
    <div className="group border-t border-white/10 py-6">
      <div className="flex gap-4">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white text-black">{icon}</div>
        <div>
          <p className="text-xs uppercase tracking-[0.2em] text-white/40">{label}</p>
          <p className="mt-2 text-3xl font-semibold">{title}</p>
          <p className="mt-2 leading-7 text-white/50">{detail}</p>
        </div>
      </div>
    </div>
  );
}

function SettingsLine({ icon, title, detail }: { icon: React.ReactNode; title: string; detail: string }) {
  return (
    <div className="border-t border-white/10 py-6">
      <div className="flex h-10 w-10 items-center justify-center rounded-full bg-white text-black">{icon}</div>
      <p className="mt-5 text-2xl font-semibold">{title}</p>
      <p className="mt-3 leading-7 text-white/50">{detail}</p>
    </div>
  );
}

function countBy(items: string[]) {
  return items.reduce<Record<string, number>>((acc, item) => {
    acc[item] = (acc[item] ?? 0) + 1;
    return acc;
  }, {});
}

function today() {
  return new Date().toISOString().slice(0, 10);
}

function inDays(days: number) {
  const date = new Date();
  date.setDate(date.getDate() + days);
  return date.toISOString().slice(0, 10);
}

function scheduleReviewedProblem(problem: Problem): Problem {
  const confidence = Math.min(10, toTenPointConfidence(problem.confidence) + 1);
  return {
    ...problem,
    confidence,
    revisionStatus: (confidence < 8 ? "Soon" : "Scheduled") as Problem["revisionStatus"],
    revisionCount: problem.revisionCount + 1,
    nextRevisionDate: confidence < 8 ? inDays(9) : inDays(21),
    updatedAt: today()
  };
}

function revisionLabel(problem: Problem) {
  if (isOverdue(problem.nextRevisionDate)) return "Overdue";
  if (problem.revisionStatus === "Due") return "Due";
  if (toTenPointConfidence(problem.confidence) < 8) return "Below 8/10";
  if (problem.revisionStatus === "Soon") return "Soon";
  return "Scheduled";
}

function isOverdue(date?: string) {
  return Boolean(date && date < today());
}

function splitList(value: string) {
  return value.split(",").map((item) => item.trim()).filter(Boolean);
}
