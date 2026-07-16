"use client";

import { cn } from "@/lib/utils";

interface GlassCardProps {
  children: React.ReactNode;
  className?: string;
  hover?: boolean;
  onClick?: () => void;
  as?: "div" | "article" | "section";
  glow?: boolean;
  neon?: boolean;
}

export function GlassCard({
  children,
  className,
  hover = false,
  onClick,
  as = "div",
  glow = false,
  neon = false,
}: GlassCardProps) {
  const Component = as;

  return (
    <Component
      className={cn(
        "group/card relative overflow-hidden rounded-xl border backdrop-blur-xl transition-all duration-500",
        "border-white/[0.08] bg-white/[0.03]",
        "shadow-[0_0_1px_1px_rgba(0,0,0,0.02),0_4px_16px_rgba(0,0,0,0.12)]",
        hover && "cursor-pointer hover:bg-white/[0.06] hover:border-white/[0.15] hover:-translate-y-0.5",
        onClick && "cursor-pointer active:scale-[0.99]",
        glow && "animate-glow-pulse",
        neon && "animate-border-breathe",
        className
      )}
      onClick={onClick}
    >
      {/* Top edge shine line */}
      <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-white/[0.12] to-transparent" />

      {/* Hover scan-line sweep */}
      <div className="pointer-events-none absolute left-0 right-0 h-[1px] bg-gradient-to-r from-transparent via-cyan-400/30 to-transparent opacity-0 group-hover/card:opacity-100 group-hover/card:animate-scan-line" />

      {/* Hover corner glow */}
      <div className="pointer-events-none absolute -top-12 -right-12 h-32 w-32 rounded-full bg-cyan-500/0 blur-2xl transition-all duration-700 group-hover/card:bg-cyan-500/8" />
      <div className="pointer-events-none absolute -bottom-12 -left-12 h-32 w-32 rounded-full bg-purple-500/0 blur-2xl transition-all duration-700 group-hover/card:bg-purple-500/5" />

      {/* Content */}
      <div className="relative z-10">{children}</div>
    </Component>
  );
}
