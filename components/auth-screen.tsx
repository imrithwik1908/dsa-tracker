"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Binary, Braces, LockKeyhole, Route, Sparkles, UserPlus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { apiRequest, AuthUser } from "@/lib/api-client";

export function AuthScreen({ onAuthenticated }: { onAuthenticated: (user: AuthUser) => void }) {
  const [mode, setMode] = useState<"login" | "signup">("login");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [experienceLevel, setExperienceLevel] = useState("beginner");
  const [interviewTimeline, setInterviewTimeline] = useState("3-6-months");
  const [dailyGoalMinutes, setDailyGoalMinutes] = useState(45);
  const [targetCompanies, setTargetCompanies] = useState("");
  const [useStarterData, setUseStarterData] = useState(false);
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  async function submit() {
    setError("");
    setIsLoading(true);
    try {
      const result = await apiRequest<{ user: AuthUser }>(`/api/auth/${mode}`, {
        method: "POST",
        body: JSON.stringify({
          username,
          password,
          displayName,
          experienceLevel,
          interviewTimeline,
          dailyGoalMinutes,
          targetCompanies,
          useStarterData
        })
      });
      onAuthenticated(result.user);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Authentication failed");
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <main className="relative min-h-screen overflow-hidden bg-black px-4 py-8 text-white">
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute left-1/2 top-0 h-[42rem] w-[90rem] -translate-x-1/2 bg-[linear-gradient(90deg,rgba(255,255,255,0.07)_1px,transparent_1px),linear-gradient(180deg,rgba(255,255,255,0.045)_1px,transparent_1px)] bg-[size:72px_72px] [mask-image:linear-gradient(to_bottom,black,transparent_80%)]" />
        <div className="absolute left-0 top-0 h-px w-full bg-gradient-to-r from-calm-blue/50 via-white/30 to-calm-green/40" />
      </div>

      <section className="relative z-10 mx-auto grid min-h-[calc(100vh-4rem)] max-w-6xl gap-10 lg:grid-cols-[1.05fr_0.95fr] lg:items-center">
        <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }}>
          <Badge tone="blue">DSA Journey · private workspace</Badge>
          <h1 className="mt-6 max-w-3xl text-5xl font-semibold leading-[0.96] tracking-normal sm:text-7xl">
            Sign in to your algorithm cockpit.
          </h1>
          <p className="mt-6 max-w-2xl text-lg leading-8 text-white/58">
            Your solves, confidence scores, pattern notes, code snippets, and revision schedule now live in MongoDB behind your own account.
          </p>
          <div className="mt-10 grid gap-4 sm:grid-cols-3">
            <AuthSignal icon={<Route size={18} />} title="Revision graph" detail="Below 8/10 auto-returns." />
            <AuthSignal icon={<Braces size={18} />} title="Snippet vault" detail="Keep code with reasoning." />
            <AuthSignal icon={<Binary size={18} />} title="Pattern memory" detail="Mastery from tagged solves." />
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.08 }}
          className="rounded-[2rem] border border-white/10 bg-white/[0.04] p-6 shadow-soft backdrop-blur-2xl"
        >
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="eyebrow">{mode === "login" ? "Login" : "Signup"}</p>
              <h2 className="mt-2 text-3xl font-semibold">{mode === "login" ? "Welcome back." : "Create your vault."}</h2>
            </div>
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-white text-black">
              {mode === "login" ? <LockKeyhole size={20} /> : <UserPlus size={20} />}
            </div>
          </div>

          <div className="mt-7 grid gap-4">
            {mode === "signup" ? (
              <label>
                <span className="text-sm text-white/50">Display name</span>
                <input className="input-shell mt-2 w-full" value={displayName} onChange={(event) => setDisplayName(event.target.value)} placeholder="Rithwik" />
              </label>
            ) : null}
            <label>
              <span className="text-sm text-white/50">Username</span>
              <input className="input-shell mt-2 w-full" value={username} onChange={(event) => setUsername(event.target.value)} autoComplete="username" />
            </label>
            <label>
              <span className="text-sm text-white/50">Password</span>
              <input className="input-shell mt-2 w-full" type="password" value={password} onChange={(event) => setPassword(event.target.value)} autoComplete={mode === "login" ? "current-password" : "new-password"} />
            </label>
            {mode === "signup" ? (
              <div className="grid gap-4 sm:grid-cols-2">
                <label>
                  <span className="text-sm text-white/50">DSA level</span>
                  <select className="input-shell mt-2 w-full" value={experienceLevel} onChange={(event) => setExperienceLevel(event.target.value)}>
                    <option value="beginner">Beginner</option>
                    <option value="intermediate">Intermediate</option>
                    <option value="advanced">Advanced</option>
                    <option value="interview-ready">Interview ready</option>
                  </select>
                </label>
                <label>
                  <span className="text-sm text-white/50">Interview timeline</span>
                  <select className="input-shell mt-2 w-full" value={interviewTimeline} onChange={(event) => setInterviewTimeline(event.target.value)}>
                    <option value="now">Now</option>
                    <option value="1-3-months">1-3 months</option>
                    <option value="3-6-months">3-6 months</option>
                    <option value="no-date">No date yet</option>
                  </select>
                </label>
                <label>
                  <span className="text-sm text-white/50">Daily goal minutes</span>
                  <input className="input-shell mt-2 w-full" type="number" min={10} max={240} value={dailyGoalMinutes} onChange={(event) => setDailyGoalMinutes(Number(event.target.value))} />
                </label>
                <label>
                  <span className="text-sm text-white/50">Target companies</span>
                  <input className="input-shell mt-2 w-full" value={targetCompanies} onChange={(event) => setTargetCompanies(event.target.value)} placeholder="Google, Amazon, Meta" />
                </label>
                <label className="flex items-start gap-3 rounded-2xl border border-white/10 bg-white/[0.035] p-4 sm:col-span-2">
                  <input className="mt-1 accent-white" type="checkbox" checked={useStarterData} onChange={(event) => setUseStarterData(event.target.checked)} />
                  <span>
                    <span className="block text-sm font-medium">Load starter sample data</span>
                    <span className="mt-1 block text-xs leading-5 text-white/45">
                      Off by default. Leave this unchecked for a truly empty account.
                    </span>
                  </span>
                </label>
              </div>
            ) : null}
          </div>

          {error ? (
            <p className="mt-4 rounded-2xl border border-red-300/20 bg-red-300/10 p-3 text-sm text-red-100">{error}</p>
          ) : null}

          <Button className="mt-6 w-full" variant="primary" onClick={submit} disabled={isLoading}>
            {isLoading ? "Checking..." : mode === "login" ? "Enter workspace" : "Create account"}
          </Button>

          <button
            className="mt-5 w-full text-center text-sm text-white/48 transition hover:text-white"
            onClick={() => {
              setError("");
              setMode(mode === "login" ? "signup" : "login");
            }}
          >
            {mode === "login" ? "Need an account? Sign up" : "Already have an account? Log in"}
          </button>

          <div className="mt-7 flex items-center gap-3 border-t border-white/10 pt-5 text-sm text-white/45">
            <Sparkles size={16} />
            New accounts start empty unless starter data is selected.
          </div>
        </motion.div>
      </section>
    </main>
  );
}

function AuthSignal({ icon, title, detail }: { icon: React.ReactNode; title: string; detail: string }) {
  return (
    <div className="border-t border-white/10 py-4">
      <div className="flex h-9 w-9 items-center justify-center rounded-full bg-white text-black">{icon}</div>
      <p className="mt-4 font-medium">{title}</p>
      <p className="mt-1 text-sm text-white/42">{detail}</p>
    </div>
  );
}
