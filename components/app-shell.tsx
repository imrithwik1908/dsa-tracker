"use client";

import {
  BarChart3,
  BookOpen,
  CalendarDays,
  Focus,
  Home,
  ListChecks,
  UserCircle,
  Settings,
  Sparkles
} from "lucide-react";
import { cn } from "@/lib/utils";

const navItems = [
  { id: "dashboard", label: "Dashboard", icon: Home },
  { id: "problems", label: "Problems", icon: ListChecks },
  { id: "patterns", label: "Patterns", icon: BookOpen },
  { id: "revision", label: "Revision", icon: CalendarDays },
  { id: "daily", label: "Daily", icon: Focus },
  { id: "analytics", label: "Analytics", icon: BarChart3 },
  { id: "profile", label: "Profile", icon: UserCircle },
  { id: "settings", label: "Settings", icon: Settings }
] as const;

export type AppView = (typeof navItems)[number]["id"];

export function AppShell({
  activeView,
  onViewChange,
  username,
  onLogout,
  children
}: {
  activeView: AppView;
  onViewChange: (view: AppView) => void;
  username?: string;
  onLogout?: () => void;
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen overflow-hidden">
      <div className="pointer-events-none fixed inset-0 opacity-45">
        <div className="absolute left-0 right-0 top-0 h-px bg-gradient-to-r from-calm-blue/40 via-white/30 to-calm-green/30" />
        <div className="absolute left-1/2 top-0 h-[34rem] w-[80rem] -translate-x-1/2 bg-[linear-gradient(90deg,rgba(255,255,255,0.035)_1px,transparent_1px),linear-gradient(180deg,rgba(255,255,255,0.026)_1px,transparent_1px)] bg-[size:72px_72px] [mask-image:linear-gradient(to_bottom,black,transparent_70%)]" />
      </div>

      <header className="sticky top-0 z-40 border-b border-white/10 bg-black/70 backdrop-blur-2xl">
        <div className="mx-auto grid max-w-7xl gap-4 px-4 py-4 sm:px-6 lg:grid-cols-[auto_minmax(0,1fr)_auto] lg:items-center lg:px-8">
          <button
            onClick={() => onViewChange("dashboard")}
            className="flex w-fit items-center gap-3 text-left"
          >
            <span className="flex h-10 w-10 items-center justify-center rounded-full bg-white text-black shadow-[0_0_50px_rgba(255,255,255,0.2)]">
              <Sparkles size={18} />
            </span>
            <span>
              <span className="block text-base font-semibold tracking-normal">
                DSA Journey
              </span>
              <span className="block text-xs text-white/40">Private practice OS</span>
            </span>
          </button>

          <nav className="flex max-w-full gap-1 overflow-x-auto rounded-full border border-white/10 bg-white/[0.035] p-1 shadow-soft [scrollbar-width:none] [&::-webkit-scrollbar]:hidden lg:justify-self-center">
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.id}
                  onClick={() => onViewChange(item.id)}
                  className={cn(
                    "flex h-9 shrink-0 items-center gap-2 whitespace-nowrap rounded-full px-3 text-xs font-medium text-white/50 transition hover:bg-white/[0.07] hover:text-white sm:px-4 sm:text-sm",
                    activeView === item.id &&
                      "bg-white text-black shadow-[0_12px_36px_rgba(255,255,255,0.12)] hover:bg-white hover:text-black"
                  )}
                >
                  <Icon size={15} />
                  {item.label}
                </button>
              );
            })}
          </nav>

          <div className="flex min-w-0 items-center gap-3 text-sm lg:justify-self-end">
            {username ? <span className="hidden max-w-40 truncate text-white/45 sm:inline">@{username}</span> : null}
            {onLogout ? (
              <button className="rounded-full border border-white/10 px-4 py-2 text-white/55 transition hover:bg-white/[0.06] hover:text-white" onClick={onLogout}>
                Logout
              </button>
            ) : null}
          </div>
        </div>
      </header>

      <main className="relative z-10 mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        {children}
      </main>
    </div>
  );
}
