"use client";

import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

export function StatCard({
  label,
  value,
  detail,
  icon,
  className
}: {
  label: string;
  value: string | number;
  detail?: string;
  icon?: React.ReactNode;
  className?: string;
}) {
  return (
    <motion.div
      whileHover={{ y: -3 }}
      className={cn("quiet-card rounded-xl p-5 transition hover:border-white/18", className)}
    >
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-sm text-white/50">{label}</p>
          <p className="mt-3 text-3xl font-semibold tracking-normal text-white">{value}</p>
        </div>
        {icon ? (
          <div className="flex h-10 w-10 items-center justify-center rounded-lg border border-white/10 bg-white/[0.045] text-white/70">
            {icon}
          </div>
        ) : null}
      </div>
      {detail ? <p className="mt-4 text-sm text-white/50">{detail}</p> : null}
    </motion.div>
  );
}
