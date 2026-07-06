"use client";

import { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import { Clock, Code2, Download, ExternalLink, Heart, Plus, Save, Search, Trash2, X } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ProgressBar } from "@/components/ui/progress";
import { CodeSnippet, Difficulty, Importance, Problem, ProblemStatus } from "@/lib/types";
import { confidenceClass, toTenPointConfidence } from "@/lib/insights";
import { cn, formatMinutes } from "@/lib/utils";

const statuses: ProblemStatus[] = ["Not Started", "Attempted", "Solved", "Revisit", "Mastered"];
const difficulties: Array<"All" | Difficulty> = ["All", "Easy", "Medium", "Hard"];
const complexityOptions = ["TBD", "O(1)", "O(log n)", "O(n)", "O(n log n)", "O(n²)", "O(n³)", "O(2ⁿ)", "O(n!)", "O(n + m)", "O(V + E)"];
const emptyProblem = {
  title: "",
  problemUrl: "",
  difficulty: "Easy" as Difficulty,
  topics: "",
  patterns: "",
  companies: "",
  tags: "",
  status: "Not Started" as ProblemStatus,
  notes: "",
  confidence: 5,
  solutionLabel: "Initial solution",
  solutionLanguage: "Python" as CodeSnippet["language"],
  solutionCode: ""
};

export function ProblemTracker({
  problems,
  onAddProblem,
  onUpdateProblem,
  onDeleteProblem
}: {
  problems: Problem[];
  onAddProblem: (problem: Problem) => void;
  onUpdateProblem: (problem: Problem) => void;
  onDeleteProblem: (id: string) => void;
}) {
  const [query, setQuery] = useState("");
  const [difficulty, setDifficulty] = useState<"All" | Difficulty>("All");
  const [status, setStatus] = useState<ProblemStatus | "All">("All");
  const [draft, setDraft] = useState(emptyProblem);
  const [selectedId, setSelectedId] = useState(problems[0]?.id ?? "");
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [isWritingOpen, setIsWritingOpen] = useState(false);

  const selected = problems.find((problem) => problem.id === selectedId) ?? problems[0] ?? null;

  useEffect(() => {
    if (!selectedId && problems[0]) setSelectedId(problems[0].id);
  }, [problems, selectedId]);

  const visibleProblems = useMemo(() => {
    return problems.filter((problem) => {
      const haystack = [
        problem.title,
        problem.difficulty,
        problem.status,
        ...problem.topics,
        ...problem.patterns,
        ...problem.companies,
        ...problem.tags
      ].join(" ").toLowerCase();
      return (
        haystack.includes(query.toLowerCase()) &&
        (difficulty === "All" || problem.difficulty === difficulty) &&
        (status === "All" || problem.status === status)
      );
    });
  }, [difficulty, problems, query, status]);

  function addProblem() {
    if (!draft.title.trim()) return false;
    const now = new Date().toISOString().slice(0, 10);
    const problem: Problem = {
      id: `${draft.title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "")}-${Date.now()}`,
      title: draft.title.trim(),
      platform: "LeetCode",
      problemUrl: draft.problemUrl,
      difficulty: draft.difficulty,
      status: draft.status,
      topics: splitList(draft.topics),
      patterns: splitList(draft.patterns),
      companies: splitList(draft.companies),
      importance: "Medium",
      confidence: draft.confidence,
      attempts: 0,
      timeSpentMinutes: 0,
      revisionCount: 0,
      revisionStatus: draft.confidence < 8 ? "Soon" : "None",
      nextRevisionDate: draft.confidence < 8 ? inDays(9) : undefined,
      isFavorite: false,
      tags: splitList(draft.tags),
      notes: draft.notes,
      hints: "",
      mistakes: "",
      intuition: draft.notes,
      approach: "",
      edgeCases: "",
      complexity: { time: "TBD", space: "TBD" },
      codeSnippets: draft.solutionCode.trim()
        ? [{
            id: `snippet-${Date.now()}`,
            label: draft.solutionLabel.trim() || "Initial solution",
            language: draft.solutionLanguage,
            code: draft.solutionCode
          }]
        : [],
      similarProblems: [],
      revisionHistory: [],
      createdAt: now,
      updatedAt: now
    };
    onAddProblem(problem);
    setSelectedId(problem.id);
    setIsWritingOpen(false);
    setDraft(emptyProblem);
    setIsAddOpen(false);
    return true;
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45 }}
      className="space-y-10"
    >
      <section className="py-6 sm:py-8">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-3xl">
            <p className="eyebrow">Problem tracker</p>
            <h1 className="mt-4 text-4xl font-semibold leading-[1.02] tracking-normal sm:text-6xl">
              Practice cockpit.
            </h1>
            <p className="mt-5 max-w-2xl text-base leading-7 text-white/58 sm:text-lg">
              Search, log confidence, write explanations, and save code blocks in one problem workspace.
            </p>
          </div>
          <div className="w-full rounded-[2rem] border border-white/10 bg-black/78 p-3 shadow-soft backdrop-blur-2xl lg:max-w-3xl">
            <div className="grid gap-2 sm:grid-cols-[minmax(0,1fr)_135px_150px_auto]">
              <label className="relative">
                <Search className="pointer-events-none absolute left-3 top-3 text-white/40" size={17} />
                <input
                  className="input-shell w-full rounded-full pl-10"
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  placeholder="Search topic, pattern, company..."
                />
              </label>
              <select className="input-shell rounded-full" value={difficulty} onChange={(event) => setDifficulty(event.target.value as typeof difficulty)}>
                {difficulties.map((item) => <option key={item}>{item}</option>)}
              </select>
              <select className="input-shell rounded-full" value={status} onChange={(event) => setStatus(event.target.value as typeof status)}>
                <option>All</option>
                {statuses.map((item) => <option key={item}>{item}</option>)}
              </select>
              <Button variant="primary" onClick={() => setIsAddOpen(true)}>
                <Plus size={16} />
                Add
              </Button>
            </div>
          </div>
        </div>
      </section>

      <section className="grid gap-8">
        <div className="space-y-1">
          {problems.length ? (
            <div className="mb-5 grid gap-3 sm:grid-cols-4">
              <ProblemStat label="Logged" value={problems.length} />
              <ProblemStat label="Visible" value={visibleProblems.length} />
              <ProblemStat label="Solved" value={problems.filter((problem) => ["Solved", "Mastered"].includes(problem.status)).length} />
              <ProblemStat label="Redo" value={problems.filter((problem) => toTenPointConfidence(problem.confidence) < 8).length} />
            </div>
          ) : null}
          {visibleProblems.map((problem, index) => (
            <ProblemStreamRow
              key={problem.id}
              index={index}
              problem={problem}
              isSelected={selected?.id === problem.id}
              onSelect={() => setSelectedId(problem.id)}
              onOpenWorkspace={() => {
                setSelectedId(problem.id);
                setIsWritingOpen(true);
              }}
              onUpdate={onUpdateProblem}
              onDelete={(id) => {
                if (id === selectedId) setIsWritingOpen(false);
                onDeleteProblem(id);
              }}
            />
          ))}
          {!visibleProblems.length ? (
            <div className="rounded-[2rem] border border-dashed border-white/12 bg-black/50 px-6 py-14 text-center">
              <p className="text-2xl font-semibold">{problems.length ? "No matches yet." : "No problems logged yet."}</p>
              <p className="mt-2 text-white/50">
                {problems.length ? "Clear one filter and your stream will breathe again." : "Use Add to create a problem with notes and a solution code block."}
              </p>
              {!problems.length ? <Button className="mt-6" variant="primary" onClick={() => setIsAddOpen(true)}><Plus size={16} /> Add first problem</Button> : null}
            </div>
          ) : null}
        </div>

      </section>

      <AddProblemModal
        open={isAddOpen}
        draft={draft}
        setDraft={setDraft}
        onClose={() => setIsAddOpen(false)}
        addProblem={addProblem}
      />
      {isWritingOpen && selected ? (
        <WritingPanelModal problem={selected} onUpdate={onUpdateProblem} onClose={() => setIsWritingOpen(false)} />
      ) : null}
    </motion.div>
  );
}

function ProblemStat({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="rounded-2xl border border-white/10 bg-black/55 p-4">
      <p className="text-2xl font-semibold">{value}</p>
      <p className="mt-1 text-xs uppercase tracking-[0.18em] text-white/35">{label}</p>
    </div>
  );
}

function ProblemStreamRow({
  index,
  problem,
  isSelected,
  onSelect,
  onOpenWorkspace,
  onUpdate,
  onDelete
}: {
  index: number;
  problem: Problem;
  isSelected: boolean;
  onSelect: () => void;
  onOpenWorkspace: () => void;
  onUpdate: (problem: Problem) => void;
  onDelete: (id: string) => void;
}) {
  return (
    <motion.div
      whileHover={{ x: 5 }}
      onClick={onSelect}
      className={cn(
        "group cursor-pointer rounded-[1.5rem] border border-white/10 bg-black/38 p-4 transition hover:border-white/24 hover:bg-white/[0.035]",
        isSelected && "border-white/30 bg-white/[0.045]"
      )}
    >
      <div className="grid gap-4 md:grid-cols-[44px_1fr_auto] md:items-center">
        <span className="flex h-10 w-10 items-center justify-center rounded-full border border-white/10 bg-white/[0.035] font-mono text-xs text-white/38">{String(index + 1).padStart(2, "0")}</span>
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="text-xl font-semibold leading-tight sm:text-2xl">{problem.title}</h3>
            <Badge tone={difficultyTone(problem.difficulty)}>{problem.difficulty}</Badge>
            <Badge tone={problem.status === "Mastered" ? "green" : problem.status === "Revisit" ? "amber" : "neutral"}>
              {problem.status}
            </Badge>
          </div>
          <div className="mt-3 flex flex-wrap gap-2">
            {problem.topics.concat(problem.patterns).slice(0, 6).map((tag) => <Badge key={tag}>{tag}</Badge>)}
          </div>
          <p className="mt-3 text-sm leading-6 text-white/42">
            {problem.notes || problem.approach || problem.mistakes || "No notes yet. Open the writing panel to add reasoning."}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2 md:justify-end">
          <Button
            size="icon"
            variant="ghost"
            onClick={(event) => {
              event.stopPropagation();
              onUpdate({ ...problem, isFavorite: !problem.isFavorite, updatedAt: today() });
            }}
            aria-label="Toggle favorite"
          >
            <Heart size={16} className={problem.isFavorite ? "fill-red-500 text-red-500" : ""} />
          </Button>
          <Button
            size="sm"
            onClick={(event) => {
              event.stopPropagation();
              onOpenWorkspace();
            }}
          >
            <Code2 size={15} />
            Write
          </Button>
          <Button
            size="sm"
            onClick={(event) => {
              event.stopPropagation();
              onUpdate(logProblemDone(problem, Math.max(8, toTenPointConfidence(problem.confidence))));
            }}
          >
            Log done
          </Button>
          <Button
            size="icon"
            variant="ghost"
            onClick={(event) => {
              event.stopPropagation();
              onDelete(problem.id);
            }}
            aria-label="Delete problem"
          >
            <Trash2 size={16} />
          </Button>
        </div>
      </div>
    </motion.div>
  );
}

function WritingPanelModal({ problem, onUpdate, onClose }: { problem: Problem; onUpdate: (problem: Problem) => void; onClose: () => void }) {
  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black/82 px-4 py-6 backdrop-blur-xl sm:px-6 sm:py-8">
      <motion.div
        initial={{ opacity: 0, y: 18, scale: 0.985 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.22 }}
        className="mx-auto w-full max-w-7xl"
      >
        <ProblemEditor problem={problem} onUpdate={onUpdate} onClose={onClose} />
      </motion.div>
    </div>
  );
}

function ProblemEditor({ problem, onUpdate, onClose }: { problem: Problem; onUpdate: (problem: Problem) => void; onClose: () => void }) {
  const confidence = toTenPointConfidence(problem.confidence);
  const mastery = confidence * 10;

  return (
    <div className="rounded-[2rem] border border-white/10 bg-[#070707] p-5 shadow-[0_30px_120px_rgba(0,0,0,0.72)] sm:p-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="eyebrow">Writing panel</p>
          <h2 className="mt-3 text-3xl font-semibold leading-tight sm:text-5xl">{problem.title}</h2>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          {problem.problemUrl ? (
            <a className="rounded-full border border-white/10 p-2 text-white/60 transition hover:text-white" href={problem.problemUrl} target="_blank" rel="noreferrer">
              <ExternalLink size={17} />
            </a>
          ) : null}
          <Button size="icon" variant="ghost" onClick={onClose} aria-label="Close writing panel">
            <X size={17} />
          </Button>
        </div>
      </div>

      <div className="mt-6 grid gap-5 xl:grid-cols-[minmax(0,1fr)_360px]">
        <div className="min-w-0 space-y-5">
          <div className="grid gap-4 lg:grid-cols-2">
            <EditableText label="Intuition" tall value={problem.intuition || problem.notes} onChange={(value) => onUpdate({ ...problem, intuition: value, updatedAt: today() })} />
            <div className="grid gap-4">
              <EditableText label="Mistakes" value={problem.mistakes} onChange={(value) => onUpdate({ ...problem, mistakes: value, updatedAt: today() })} />
              <EditableText label="Edge cases" value={problem.edgeCases} onChange={(value) => onUpdate({ ...problem, edgeCases: value, updatedAt: today() })} />
            </div>
          </div>

          <ComplexityEditor problem={problem} onUpdate={onUpdate} />
          <CodeSnippetEditor problem={problem} onUpdate={onUpdate} />
        </div>

        <aside className="space-y-4">
          <div className="rounded-2xl border border-white/10 bg-white/[0.035] p-4">
            <div className="grid grid-cols-3 gap-3 text-sm">
              <InlineMetric label="Confidence" value={`${confidence}/10`} />
              <InlineMetric label="Attempts" value={problem.attempts} />
              <InlineMetric label="Time" value={formatMinutes(problem.timeSpentMinutes)} icon={<Clock size={13} />} />
            </div>
            <ProgressBar value={mastery} className="mt-5" tone={mastery > 70 ? "green" : "blue"} />
            <div className="mt-3 flex flex-wrap gap-2">
              <Badge tone={confidence >= 8 ? "green" : confidence >= 6 ? "amber" : "red"}>
                {confidenceClass(confidence)}
              </Badge>
              {confidence < 8 ? (
                <Badge tone="amber">Redo {problem.nextRevisionDate ?? inDays(9)}</Badge>
              ) : (
                <Badge tone="green">No urgent redo</Badge>
              )}
            </div>
          </div>

          <LogDonePanel problem={problem} onUpdate={onUpdate} />
          <MetadataEditor problem={problem} onUpdate={onUpdate} />

          <div className="grid gap-2">
            <Button onClick={() => exportProblemMarkdown(problem)}>
              <Download size={16} />
              Export markdown
            </Button>
            <div className="grid grid-cols-2 gap-2">
              <Button onClick={() => onUpdate(scheduleByConfidence({ ...problem, confidence: Math.max(1, confidence - 1), updatedAt: today() }))}>Lower</Button>
              <Button onClick={() => onUpdate(scheduleByConfidence({ ...problem, confidence: Math.min(10, confidence + 1), updatedAt: today() }))}>Raise</Button>
              <Button onClick={() => onUpdate({ ...problem, status: "Revisit", revisionStatus: "Due", nextRevisionDate: today(), updatedAt: today() })}>Revisit</Button>
              <Button onClick={() => onUpdate({ ...problem, attempts: problem.attempts + 1, timeSpentMinutes: problem.timeSpentMinutes + 25, updatedAt: today() })}>+ attempt</Button>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}

function LogDonePanel({ problem, onUpdate }: { problem: Problem; onUpdate: (problem: Problem) => void }) {
  const [confidence, setConfidence] = useState(toTenPointConfidence(problem.confidence));
  const [minutes, setMinutes] = useState(25);

  useEffect(() => {
    setConfidence(toTenPointConfidence(problem.confidence));
  }, [problem.id, problem.confidence]);

  return (
    <div className="mt-6 rounded-2xl border border-white/10 bg-white/[0.035] p-4">
      <div className="flex items-center gap-3">
        <Save size={16} className="text-calm-green" />
        <p className="font-medium">Log problem done</p>
      </div>
      <div className="mt-4 grid gap-3 sm:grid-cols-[1fr_120px]">
        <label>
          <span className="text-xs text-white/40">Confidence: {confidence}/10 · {confidenceClass(confidence)}</span>
          <input
            className="mt-2 w-full accent-white"
            type="range"
            min={1}
            max={10}
            value={confidence}
            onChange={(event) => setConfidence(Number(event.target.value))}
          />
        </label>
        <label>
          <span className="text-xs text-white/40">Minutes</span>
          <input
            className="input-shell mt-2 w-full"
            type="number"
            min={0}
            value={minutes}
            onChange={(event) => setMinutes(Number(event.target.value))}
          />
        </label>
      </div>
      <p className="mt-3 text-xs leading-5 text-white/45">
        Scores 8-10 stay scheduled normally. Scores 1-7 are automatically placed in revision for {inDays(9)}.
      </p>
      <Button
        className="mt-4 w-full"
        variant="primary"
        onClick={() => onUpdate(logProblemDone({ ...problem, timeSpentMinutes: problem.timeSpentMinutes + minutes }, confidence))}
      >
        Save completion
      </Button>
    </div>
  );
}

function MetadataEditor({ problem, onUpdate }: { problem: Problem; onUpdate: (problem: Problem) => void }) {
  return (
    <details className="mt-5 rounded-2xl border border-white/10 bg-white/[0.025] p-4">
      <summary className="cursor-pointer list-none text-sm font-medium">Edit problem metadata</summary>
      <div className="mt-4 grid gap-3">
        <input className="input-shell" value={problem.title} onChange={(event) => onUpdate({ ...problem, title: event.target.value, updatedAt: today() })} />
        <input className="input-shell" value={problem.problemUrl} onChange={(event) => onUpdate({ ...problem, problemUrl: event.target.value, updatedAt: today() })} />
        <div className="grid grid-cols-2 gap-3">
          <select className="input-shell" value={problem.difficulty} onChange={(event) => onUpdate({ ...problem, difficulty: event.target.value as Difficulty, updatedAt: today() })}>
            <option>Easy</option>
            <option>Medium</option>
            <option>Hard</option>
          </select>
          <select className="input-shell" value={problem.status} onChange={(event) => onUpdate({ ...problem, status: event.target.value as ProblemStatus, updatedAt: today() })}>
            {statuses.map((status) => <option key={status}>{status}</option>)}
          </select>
        </div>
        <select className="input-shell" value={problem.importance} onChange={(event) => onUpdate({ ...problem, importance: event.target.value as Importance, updatedAt: today() })}>
          <option>Low</option>
          <option>Medium</option>
          <option>High</option>
        </select>
        <input className="input-shell" value={problem.topics.join(", ")} onChange={(event) => onUpdate({ ...problem, topics: splitList(event.target.value), updatedAt: today() })} />
        <input className="input-shell" value={problem.patterns.join(", ")} onChange={(event) => onUpdate({ ...problem, patterns: splitList(event.target.value), updatedAt: today() })} />
        <input className="input-shell" value={problem.companies.join(", ")} onChange={(event) => onUpdate({ ...problem, companies: splitList(event.target.value), updatedAt: today() })} />
        <input className="input-shell" value={problem.tags.join(", ")} onChange={(event) => onUpdate({ ...problem, tags: splitList(event.target.value), updatedAt: today() })} />
      </div>
    </details>
  );
}

function ComplexityEditor({ problem, onUpdate }: { problem: Problem; onUpdate: (problem: Problem) => void }) {
  const timeOptions = withCurrentOption(problem.complexity.time, complexityOptions);
  const spaceOptions = withCurrentOption(problem.complexity.space, complexityOptions.filter((option) => option !== "O(V + E)").concat("O(V)", "O(E)"));

  return (
    <div className="mt-5 grid grid-cols-2 gap-3">
      <label>
        <span className="text-xs text-white/40">Time complexity</span>
        <select className="input-shell mt-2 w-full" value={problem.complexity.time} onChange={(event) => onUpdate({ ...problem, complexity: { ...problem.complexity, time: event.target.value }, updatedAt: today() })}>
          {timeOptions.map((option) => <option key={option}>{option}</option>)}
        </select>
      </label>
      <label>
        <span className="text-xs text-white/40">Space complexity</span>
        <select className="input-shell mt-2 w-full" value={problem.complexity.space} onChange={(event) => onUpdate({ ...problem, complexity: { ...problem.complexity, space: event.target.value }, updatedAt: today() })}>
          {spaceOptions.map((option) => <option key={option}>{option}</option>)}
        </select>
      </label>
    </div>
  );
}

function CodeSnippetEditor({ problem, onUpdate }: { problem: Problem; onUpdate: (problem: Problem) => void }) {
  const [activeId, setActiveId] = useState(problem.codeSnippets[0]?.id ?? "");
  const [isEditingCode, setIsEditingCode] = useState(false);
  const activeSnippet = problem.codeSnippets.find((snippet) => snippet.id === activeId) ?? problem.codeSnippets[0] ?? null;

  useEffect(() => {
    if (!problem.codeSnippets.length) {
      setActiveId("");
      setIsEditingCode(false);
      return;
    }
    if (!problem.codeSnippets.some((snippet) => snippet.id === activeId)) {
      setActiveId(problem.codeSnippets[0].id);
    }
  }, [activeId, problem.codeSnippets]);

  function updateSnippet(snippet: CodeSnippet) {
    onUpdate({
      ...problem,
      codeSnippets: problem.codeSnippets.map((item) => (item.id === snippet.id ? snippet : item)),
      updatedAt: today()
    });
  }

  function addSnippet() {
    const snippetId = `snippet-${Date.now()}`;
    onUpdate({
      ...problem,
      codeSnippets: [
        ...problem.codeSnippets,
        {
          id: snippetId,
          label: "New snippet",
          language: "Python",
          code: "# Write solution here"
        }
      ],
      updatedAt: today()
    });
    setActiveId(snippetId);
    setIsEditingCode(true);
  }

  return (
    <div className="mt-6 rounded-2xl border border-white/10 bg-white/[0.025] p-4">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-4">
        <div className="flex items-center gap-2">
          <Code2 size={16} className="text-calm-blue" />
          <p className="font-medium">Code snippets and solution logic</p>
        </div>
        <div className="flex items-center gap-2">
          <Badge tone="blue">{problem.codeSnippets.length} saved</Badge>
          <Button size="sm" onClick={addSnippet}>
            <Plus size={15} />
            Snippet
          </Button>
        </div>
      </div>

      {!problem.codeSnippets.length || !activeSnippet ? (
        <div className="mt-4 rounded-2xl border border-dashed border-white/15 bg-black/40 p-5 text-sm text-white/45">
          No code saved yet. Add a snippet when you want to preserve a solution, helper, or alternate logic.
        </div>
      ) : (
        <div className="mt-4 space-y-4">
          <div className="flex gap-2 overflow-x-auto pb-1">
            {problem.codeSnippets.map((snippet) => (
              <button
                key={snippet.id}
                type="button"
                onClick={() => {
                  setActiveId(snippet.id);
                  setIsEditingCode(false);
                }}
                className={cn(
                  "shrink-0 rounded-full border px-3 py-2 text-sm transition",
                  snippet.id === activeSnippet.id ? "border-calm-blue/45 bg-calm-blue/12 text-calm-blue" : "border-white/10 bg-white/[0.035] text-white/55 hover:text-white"
                )}
              >
                {snippet.label || "Snippet"} · {snippet.language}
              </button>
            ))}
          </div>

          <div className="overflow-hidden rounded-2xl border border-white/10 bg-[#050505] shadow-soft">
            <div className="grid gap-2 border-b border-white/10 bg-white/[0.035] p-3 sm:grid-cols-[minmax(0,1fr)_150px_auto_auto]">
              <input className="input-shell bg-transparent" value={activeSnippet.label} onChange={(event) => updateSnippet({ ...activeSnippet, label: event.target.value })} />
              <select className="input-shell" value={activeSnippet.language} onChange={(event) => updateSnippet({ ...activeSnippet, language: event.target.value as CodeSnippet["language"] })}>
                <option>Python</option>
                <option>Java</option>
                <option>TypeScript</option>
                <option>JavaScript</option>
                <option>C++</option>
              </select>
              <Button size="sm" onClick={() => setIsEditingCode((value) => !value)}>
                {isEditingCode ? "Preview" : "Edit"}
              </Button>
              <Button
                size="icon"
                variant="ghost"
                onClick={() => onUpdate({ ...problem, codeSnippets: problem.codeSnippets.filter((item) => item.id !== activeSnippet.id), updatedAt: today() })}
                aria-label="Delete snippet"
              >
                <Trash2 size={15} />
              </Button>
            </div>
            {isEditingCode ? (
              <textarea
                spellCheck={false}
                className="min-h-72 w-full resize-y bg-transparent p-4 font-mono text-sm leading-7 text-white/78 outline-none placeholder:text-white/25"
                value={activeSnippet.code}
                placeholder="# Paste logic, accepted solution, or alternate approach here"
                onChange={(event) => updateSnippet({ ...activeSnippet, code: event.target.value })}
              />
            ) : (
              <HighlightedCode code={activeSnippet.code} language={activeSnippet.language} />
            )}
          </div>
        </div>
      )}
    </div>
  );
}

function AddProblemModal({
  open,
  draft,
  setDraft,
  onClose,
  addProblem
}: {
  open: boolean;
  draft: typeof emptyProblem;
  setDraft: (draft: typeof emptyProblem) => void;
  onClose: () => void;
  addProblem: () => boolean;
}) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-black/80 px-4 pb-10 pt-24 backdrop-blur-xl sm:pt-28">
      <motion.div
        initial={{ opacity: 0, y: 18, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        className="w-full max-w-4xl rounded-[2rem] border border-white/10 bg-[#0b0b0b] p-5 shadow-[0_30px_120px_rgba(0,0,0,0.7)] sm:p-6"
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="eyebrow">New problem</p>
            <h2 className="mt-3 text-3xl font-semibold sm:text-4xl">Add problem to journey</h2>
            <p className="mt-2 text-sm leading-6 text-white/45">The pattern field is what connects this problem to pattern mastery.</p>
          </div>
          <Button size="icon" variant="ghost" onClick={onClose} aria-label="Close add problem form">
            <X size={18} />
          </Button>
        </div>

        <div className="mt-6 grid gap-3">
          <input className="input-shell" placeholder="Title" value={draft.title} onChange={(event) => setDraft({ ...draft, title: event.target.value })} />
          <input className="input-shell" placeholder="LeetCode URL" value={draft.problemUrl} onChange={(event) => setDraft({ ...draft, problemUrl: event.target.value })} />
          <div className="grid gap-3 sm:grid-cols-2">
            <select className="input-shell" value={draft.difficulty} onChange={(event) => setDraft({ ...draft, difficulty: event.target.value as Difficulty })}>
              <option>Easy</option>
              <option>Medium</option>
              <option>Hard</option>
            </select>
            <select className="input-shell" value={draft.status} onChange={(event) => setDraft({ ...draft, status: event.target.value as ProblemStatus })}>
              {statuses.map((item) => <option key={item}>{item}</option>)}
            </select>
          </div>
          <div className="rounded-2xl border border-white/10 bg-white/[0.035] p-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-sm font-medium">Starting confidence</p>
                <p className="mt-1 text-xs text-white/45">Anything below 8/10 is automatically queued for a redo in 9 days.</p>
              </div>
              <Badge tone={draft.confidence >= 8 ? "green" : draft.confidence >= 6 ? "amber" : "red"}>
                {draft.confidence}/10 · {confidenceClass(draft.confidence)}
              </Badge>
            </div>
            <input
              className="mt-4 w-full accent-white"
              type="range"
              min={1}
              max={10}
              value={draft.confidence}
              onChange={(event) => setDraft({ ...draft, confidence: Number(event.target.value) })}
            />
          </div>
          <input className="input-shell" placeholder="Topics, comma separated" value={draft.topics} onChange={(event) => setDraft({ ...draft, topics: event.target.value })} />
          <input className="input-shell" placeholder="Pattern tags, comma separated" value={draft.patterns} onChange={(event) => setDraft({ ...draft, patterns: event.target.value })} />
          <div className="grid gap-3 sm:grid-cols-2">
            <input className="input-shell" placeholder="Companies, comma separated" value={draft.companies} onChange={(event) => setDraft({ ...draft, companies: event.target.value })} />
            <input className="input-shell" placeholder="Tags, comma separated" value={draft.tags} onChange={(event) => setDraft({ ...draft, tags: event.target.value })} />
          </div>
          <textarea className="min-h-28 rounded-xl border border-white/10 bg-white/[0.045] p-3 text-sm outline-none placeholder:text-white/40 focus:border-white/25" placeholder="Quick notes" value={draft.notes} onChange={(event) => setDraft({ ...draft, notes: event.target.value })} />
          <div className="overflow-hidden rounded-2xl border border-white/10 bg-[#050505]">
            <div className="grid gap-3 border-b border-white/10 bg-white/[0.035] p-3 sm:grid-cols-[1fr_150px]">
              <label>
                <span className="text-xs text-white/40">Solution block label</span>
                <input className="input-shell mt-2 w-full bg-transparent" value={draft.solutionLabel} onChange={(event) => setDraft({ ...draft, solutionLabel: event.target.value })} />
              </label>
              <label>
                <span className="text-xs text-white/40">Language</span>
                <select className="input-shell mt-2 w-full" value={draft.solutionLanguage} onChange={(event) => setDraft({ ...draft, solutionLanguage: event.target.value as CodeSnippet["language"] })}>
                  <option>Python</option>
                  <option>Java</option>
                  <option>TypeScript</option>
                  <option>JavaScript</option>
                  <option>C++</option>
                </select>
              </label>
            </div>
            <textarea
              spellCheck={false}
              className="min-h-64 w-full resize-y bg-transparent p-4 font-mono text-sm leading-7 text-white/78 outline-none placeholder:text-white/25"
              placeholder="# Optional: paste solution, logic, brute force, or optimized code here"
              value={draft.solutionCode}
              onChange={(event) => setDraft({ ...draft, solutionCode: event.target.value })}
            />
          </div>
          <Button variant="primary" onClick={addProblem}>Add to journey</Button>
        </div>
      </motion.div>
    </div>
  );
}

function EditableText({ label, value, onChange, tall = false }: { label: string; value: string; onChange: (value: string) => void; tall?: boolean }) {
  return (
    <label className="block">
      <span className="text-sm font-medium text-white/70">{label}</span>
      <textarea
        className={cn(
          "mt-2 w-full resize-y rounded-2xl border border-white/10 bg-white/[0.035] p-3 text-sm leading-6 text-white/70 outline-none transition placeholder:text-white/30 focus:border-white/25",
          tall ? "min-h-[17rem]" : "min-h-32"
        )}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={`Write ${label.toLowerCase()}...`}
      />
    </label>
  );
}

function HighlightedCode({ code, language }: { code: string; language: CodeSnippet["language"] }) {
  const lines = (code || "// No code saved yet").split("\n");

  return (
    <pre className="max-h-[32rem] overflow-y-auto whitespace-pre-wrap p-4 font-mono text-sm leading-7 text-white/78">
      {lines.map((line, index) => (
        <span key={`${line}-${index}`} className="grid grid-cols-[2.25rem_minmax(0,1fr)] gap-3">
          <span className="select-none text-right text-white/22">{index + 1}</span>
          <span className="min-w-0 break-words">{highlightLine(line, language)}</span>
        </span>
      ))}
    </pre>
  );
}

function highlightLine(line: string, language: CodeSnippet["language"]) {
  const commentStart = language === "Python" ? line.indexOf("#") : line.indexOf("//");
  const codePart = commentStart >= 0 ? line.slice(0, commentStart) : line;
  const commentPart = commentStart >= 0 ? line.slice(commentStart) : "";
  const tokens = codePart.match(/("[^"]*"|'[^']*'|`[^`]*`|\b\d+(?:\.\d+)?\b|\b[A-Za-z_][A-Za-z0-9_]*\b|.)/g) ?? [];
  const keywords = languageKeywords[language];

  return (
    <>
      {tokens.map((token, index) => {
        if (/^["'`]/.test(token)) return <span key={`${token}-${index}`} className="text-calm-green">{token}</span>;
        if (/^\d/.test(token)) return <span key={`${token}-${index}`} className="text-calm-amber">{token}</span>;
        if (keywords.has(token)) return <span key={`${token}-${index}`} className="text-calm-blue">{token}</span>;
        return <span key={`${token}-${index}`}>{token}</span>;
      })}
      {commentPart ? <span className="text-white/35">{commentPart}</span> : null}
    </>
  );
}

function InlineMetric({ label, value, icon }: { label: string; value: string | number; icon?: React.ReactNode }) {
  return (
    <div className="border-l border-white/10 pl-3 first:border-l-0 first:pl-0">
      <p className="text-xs text-white/40">{label}</p>
      <p className="mt-1 flex items-center gap-1 font-medium">{icon}{value}</p>
    </div>
  );
}

function splitList(value: string) {
  return value.split(",").map((item) => item.trim()).filter(Boolean);
}

function withCurrentOption(current: string, options: string[]) {
  return current && !options.includes(current) ? [current, ...options] : options;
}

const languageKeywords: Record<CodeSnippet["language"], Set<string>> = {
  Python: new Set(["and", "as", "break", "class", "continue", "def", "elif", "else", "False", "for", "from", "if", "import", "in", "is", "lambda", "None", "not", "or", "pass", "range", "return", "self", "True", "while", "with"]),
  Java: new Set(["boolean", "break", "case", "class", "continue", "else", "false", "for", "if", "import", "int", "long", "new", "null", "private", "public", "return", "static", "String", "true", "void", "while"]),
  TypeScript: new Set(["const", "let", "var", "function", "return", "if", "else", "for", "while", "type", "interface", "class", "new", "true", "false", "null", "undefined", "number", "string", "boolean"]),
  JavaScript: new Set(["const", "let", "var", "function", "return", "if", "else", "for", "while", "class", "new", "true", "false", "null", "undefined", "map", "set"]),
  "C++": new Set(["auto", "bool", "break", "class", "const", "continue", "else", "false", "for", "if", "int", "long", "public", "return", "string", "true", "vector", "void", "while"])
};

function today() {
  return new Date().toISOString().slice(0, 10);
}

function inDays(days: number) {
  const date = new Date();
  date.setDate(date.getDate() + days);
  return date.toISOString().slice(0, 10);
}

function scheduleByConfidence(problem: Problem): Problem {
  const confidence = toTenPointConfidence(problem.confidence);
  if (confidence < 8) {
    return {
      ...problem,
      confidence,
      revisionStatus: "Soon",
      nextRevisionDate: inDays(9)
    };
  }

  return {
    ...problem,
    confidence,
    revisionStatus: problem.revisionStatus === "Due" ? "Scheduled" : problem.revisionStatus,
    nextRevisionDate: problem.nextRevisionDate ?? inDays(21)
  };
}

function logProblemDone(problem: Problem, confidence: number): Problem {
  const scheduled = scheduleByConfidence({
    ...problem,
    confidence,
    status: confidence >= 9 ? "Mastered" : "Solved",
    attempts: problem.attempts + 1,
    lastSolvedDate: today(),
    updatedAt: today()
  });

  return {
    ...scheduled,
    revisionHistory: [
      ...problem.revisionHistory,
      {
        id: `revision-${Date.now()}`,
        date: today(),
        confidence,
        notes: confidence < 8 ? "Logged done below 8/10; auto-scheduled for redo in 9 days." : "Logged done with solid confidence."
      }
    ]
  };
}

function exportProblemMarkdown(problem: Problem) {
  const markdown = [
    `# ${problem.title}`,
    "",
    `- Platform: ${problem.platform}`,
    `- Difficulty: ${problem.difficulty}`,
    `- Status: ${problem.status}`,
    `- Confidence: ${toTenPointConfidence(problem.confidence)}/10`,
    `- Patterns: ${problem.patterns.join(", ") || "None"}`,
    `- Topics: ${problem.topics.join(", ") || "None"}`,
    `- Companies: ${problem.companies.join(", ") || "None"}`,
    problem.problemUrl ? `- URL: ${problem.problemUrl}` : "",
    "",
    "## Notes",
    problem.notes || "_No notes yet._",
    "",
    "## Intuition",
    problem.intuition || "_No intuition yet._",
    "",
    "## Approach",
    problem.approach || "_No approach yet._",
    "",
    "## Mistakes",
    problem.mistakes || "_No mistakes logged yet._",
    "",
    "## Edge Cases",
    problem.edgeCases || "_No edge cases yet._",
    "",
    "## Complexity",
    `- Time: ${problem.complexity.time}`,
    `- Space: ${problem.complexity.space}`,
    "",
    "## Code Snippets",
    problem.codeSnippets.length
      ? problem.codeSnippets.map((snippet) => [
          `### ${snippet.label}`,
          "",
          `\`\`\`${languageFence(snippet.language)}`,
          snippet.code,
          "```"
        ].join("\n")).join("\n\n")
      : "_No code snippets saved yet._",
    "",
    "## Revision History",
    problem.revisionHistory.length
      ? problem.revisionHistory.map((entry) => `- ${entry.date}: ${entry.confidence}/10 - ${entry.notes}`).join("\n")
      : "_No revisions logged yet._"
  ].filter(Boolean).join("\n");

  const blob = new Blob([markdown], { type: "text/markdown;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `${problem.title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "") || "problem"}.md`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}

function languageFence(language: CodeSnippet["language"]) {
  if (language === "C++") return "cpp";
  if (language === "TypeScript") return "ts";
  if (language === "JavaScript") return "js";
  return language.toLowerCase();
}

function difficultyTone(difficulty: Difficulty) {
  if (difficulty === "Easy") return "green";
  if (difficulty === "Medium") return "amber";
  return "red";
}
