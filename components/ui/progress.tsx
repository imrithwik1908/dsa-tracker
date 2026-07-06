"use client";

import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

export function ProgressBar({
  value,
  className,
  tone = "white"
}: {
  value: number;
  className?: string;
  tone?: "white" | "green" | "blue" | "amber";
}) {
  return (
    <div className={cn("h-2 overflow-hidden rounded-full bg-white/[0.08]", className)}>
      <motion.div
        initial={{ width: 0 }}
        animate={{ width: `${Math.min(100, Math.max(0, value))}%` }}
        transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
        className={cn(
          "h-full rounded-full",
          tone === "white" && "bg-white",
          tone === "green" && "bg-calm-green",
          tone === "blue" && "bg-calm-blue",
          tone === "amber" && "bg-calm-amber"
        )}
      />
    </div>
  );
}
