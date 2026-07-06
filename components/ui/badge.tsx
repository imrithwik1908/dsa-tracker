import { cn } from "@/lib/utils";

export function Badge({
  children,
  tone = "neutral",
  className
}: {
  children: React.ReactNode;
  tone?: "neutral" | "blue" | "green" | "amber" | "red";
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex min-w-0 items-center rounded-full border px-2.5 py-1 text-xs font-medium leading-none",
        tone === "neutral" && "border-white/10 bg-white/[0.05] text-white/70",
        tone === "blue" && "border-calm-blue/20 bg-calm-blue/10 text-calm-blue",
        tone === "green" && "border-calm-green/20 bg-calm-green/10 text-calm-green",
        tone === "amber" && "border-calm-amber/20 bg-calm-amber/10 text-calm-amber",
        tone === "red" && "border-red-300/20 bg-red-300/10 text-red-200",
        className
      )}
    >
      {children}
    </span>
  );
}
