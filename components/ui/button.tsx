import { ButtonHTMLAttributes, forwardRef } from "react";
import { cn } from "@/lib/utils";

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "secondary" | "ghost";
  size?: "sm" | "md" | "icon";
};

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = "secondary", size = "md", ...props }, ref) => {
    return (
      <button
        ref={ref}
        className={cn(
          "inline-flex min-w-0 items-center justify-center gap-2 whitespace-nowrap rounded-lg text-sm font-medium text-white transition active:scale-[0.98] disabled:pointer-events-none disabled:opacity-50 [&_svg]:shrink-0",
          variant === "primary" &&
            "bg-white text-black hover:bg-white/90 shadow-[0_16px_40px_rgba(255,255,255,0.08)]",
          variant === "secondary" &&
            "border border-white/10 bg-white/[0.06] hover:border-white/20 hover:bg-white/[0.09]",
          variant === "ghost" && "hover:bg-white/[0.07] text-white/70 hover:text-white",
          size === "sm" && "h-9 px-3",
          size === "md" && "h-11 px-4",
          size === "icon" && "h-10 w-10",
          className
        )}
        {...props}
      />
    );
  }
);

Button.displayName = "Button";
