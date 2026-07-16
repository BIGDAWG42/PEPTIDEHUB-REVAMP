"use client";

import Link from "next/link";
import { cn } from "@/lib/utils";
import { motion } from "framer-motion";
import { type LucideIcon } from "lucide-react";

interface FeatureCardProps {
  icon: LucideIcon;
  title: string;
  description: string;
  className?: string;
  gradient?: string;
  href?: string;
}

export function FeatureCard({
  icon: Icon,
  title,
  description,
  className,
  gradient = "from-cyan-500/20 to-teal-500/20",
  href,
}: FeatureCardProps) {
  const cardContent = (
    <motion.div
      className={cn(
        "group relative overflow-hidden rounded-xl border border-white/[0.08] bg-white/[0.02] p-6 h-full flex flex-col justify-between",
        "backdrop-blur-sm transition-colors hover:bg-white/[0.05] hover:border-white/[0.12]",
        className
      )}
      whileHover={{ y: -4, transition: { duration: 0.2, ease: "easeOut" } }}
    >
      <div>
        <div className={cn("mb-4 inline-flex rounded-lg bg-gradient-to-br p-2.5", gradient)}>
          <Icon className="h-5 w-5 text-foreground" />
        </div>
        <h3 className="mb-1.5 font-semibold tracking-tight text-foreground">{title}</h3>
        <p className="text-sm leading-relaxed text-muted-foreground">{description}</p>
      </div>
      <div
        className={cn(
          "pointer-events-none absolute -right-6 -top-6 h-24 w-24 rounded-full bg-gradient-to-br opacity-0",
          "transition-opacity duration-500 group-hover:opacity-100",
          gradient
        )}
      />
    </motion.div>
  );

  if (href) {
    return (
      <Link href={href} className="block h-full cursor-pointer">
        {cardContent}
      </Link>
    );
  }

  return cardContent;
}
