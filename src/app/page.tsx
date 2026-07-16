"use client";

import Link from "next/link";
import {
  Library,
  Calculator,
  GitCompareArrows,
  FlaskConical,
  Bookmark,
  Sparkles,
  ArrowRight,
  Dna,
  ShieldCheck,
  Zap,
} from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { FeatureCard } from "@/components/feature-card";
import { GlassCard } from "@/components/glass-card";
import { STATS } from "@/lib/constants";
import { cn } from "@/lib/utils";

const features = [
  {
    icon: Library,
    title: "Peptide Library",
    description: "Explore 70+ peptide compounds with detailed chemical profiles, structural indexes, and storage information.",
    gradient: "from-cyan-500/20 to-teal-500/20",
    href: "/library",
  },
  {
    icon: Calculator,
    title: "Research Calculators",
    description: "Access precision reconstitution, unit conversion, and multi-peptide single-syringe calculators.",
    gradient: "from-violet-500/20 to-purple-500/20",
    href: "/calculators",
  },
  {
    icon: GitCompareArrows,
    title: "Compare Compounds",
    description: "Compare peptide mechanisms, estimated half-lives, and research categories side-by-side.",
    gradient: "from-amber-500/20 to-orange-500/20",
    href: "/compare",
  },
  {
    icon: FlaskConical,
    title: "Research Database",
    description: "Search 50+ peer-reviewed studies with direct PubMed accession integrations.",
    gradient: "from-emerald-500/20 to-green-500/20",
    href: "/research",
  },
  {
    icon: Bookmark,
    title: "Collections & Favorites",
    description: "Create folder hierarchies to organize bookmarks, favorites, and track dosing schedules.",
    gradient: "from-rose-500/20 to-pink-500/20",
    href: "/account",
  },
  {
    icon: Sparkles,
    title: "AI Research Assistant",
    description: "Get instant answers about molecular mechanisms, stability metrics, and draw protocols.",
    gradient: "from-blue-500/20 to-indigo-500/20",
    href: "/assistant",
  },
];

export default function HomePage() {
  return (
    <div className="relative overflow-hidden min-h-screen">
      {/* Hero Section */}
      <section className="relative py-20 sm:py-28 lg:py-36 z-10 overflow-hidden rounded-3xl border border-white/[0.06] bg-white/[0.01] my-4 shadow-2xl">
        {/* Background Video */}
        <div className="absolute inset-0 z-0">
          <video
            autoPlay
            loop
            muted
            playsInline
            className="w-full h-full object-cover opacity-75"
          >
            <source
              src="https://cdn.discordapp.com/attachments/1502420559785361408/1527306324038123611/remove_the_water_mark_1.mp4?ex=6a5a2e5b&is=6a58dcdb&hm=527f9dc4272af04ac273e835f36cb3d0b8ba7b418491be60ed0ffbb857e698a0&"
              type="video/mp4"
            />
          </video>
          {/* Subtle overlay to ensure high text readability and smooth borders */}
          <div className="absolute inset-0 bg-slate-950/40" />
          <div className="absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-slate-950 to-transparent" />
          <div className="absolute inset-x-0 top-0 h-20 bg-gradient-to-b from-slate-950 to-transparent" />
        </div>

        <div className="relative mx-auto max-w-4xl text-center px-4 z-10">
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-cyan-500/20 bg-cyan-500/5 px-4.5 py-1.5 text-xs font-bold text-cyan-400 backdrop-blur-md animate-float">
            <Dna className="h-4 w-4 text-cyan-400 animate-pulse" />
            Advanced In Vitro Analysis Engine
          </div>

          <h1 className="text-5xl font-bold tracking-tight sm:text-6xl lg:text-7xl leading-none text-white">
            Your peptide research
            <span className="block mt-2 text-white">
              intelligence hub
            </span>
          </h1>

          <p className="mx-auto mt-6 max-w-2xl text-base leading-relaxed text-white sm:text-lg">
            Explore biochemical registries, calculate precise reconstituted solutions, build custom cycle checklists, and consult our AI scientific assistant — all on a single premium workbench.
          </p>

          <div className="mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row">
            <Link
              href="/library"
              className={cn(
                buttonVariants({ size: "lg" }),
                "rounded-xl bg-gradient-to-r from-cyan-500 via-blue-500 to-indigo-600 px-8 font-bold text-white shadow-lg shadow-cyan-500/25 hover:shadow-cyan-500/40 hover:brightness-110 transition-all cursor-pointer h-12"
              )}
            >
              Explore Library
              <ArrowRight className="ml-2 h-4.5 w-4.5" />
            </Link>
            <Link
              href="/calculators"
              className={cn(
                buttonVariants({ variant: "outline", size: "lg" }),
                "rounded-xl border-white/[0.08] bg-white/[0.03] backdrop-blur-md hover:bg-white/[0.07] hover:border-white/[0.15] cursor-pointer h-12 px-8 font-semibold text-foreground transition-all"
              )}
            >
              Try Calculators
            </Link>
          </div>
        </div>
      </section>

      {/* Features Grid */}
      <section className="py-16 relative z-10">
        <div className="mb-12 text-center">
          <h2 className="text-3xl font-bold tracking-tight sm:text-4xl text-foreground">
            Complete Research Toolkit
          </h2>
          <p className="mt-3 text-muted-foreground text-sm max-w-md mx-auto">
            Everything required to evaluate, formulate, and track peptide research.
          </p>
        </div>

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 max-w-6xl mx-auto px-4">
          {features.map((feature) => (
            <div key={feature.title} className="h-full">
              <FeatureCard {...feature} />
            </div>
          ))}
        </div>
      </section>

      {/* Stats Counter Section */}
      <section className="py-12 relative z-10 max-w-5xl mx-auto px-4">
        <GlassCard className="p-8 border-white/[0.06] bg-white/[0.01] shadow-2xl">
          <div className="grid grid-cols-2 gap-8 sm:grid-cols-4">
            {STATS.map((stat) => (
              <div key={stat.label} className="text-center space-y-1">
                <div className="text-3xl font-extrabold tracking-tight sm:text-4xl bg-gradient-to-r from-cyan-400 to-indigo-400 bg-clip-text text-transparent">
                  {stat.value}
                </div>
                <div className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                  {stat.label}
                </div>
              </div>
            ))}
          </div>
        </GlassCard>
      </section>

      {/* Premium Highlight CTA */}
      <section className="py-20 relative z-10 max-w-5xl mx-auto px-4">
        <div className="relative overflow-hidden rounded-3xl border border-white/[0.08] bg-gradient-to-br from-cyan-500/10 via-indigo-500/5 to-transparent p-8 sm:p-12 md:p-16 text-center shadow-3xl">
          {/* Subtle background glow */}
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 pointer-events-none z-0">
            <div className="h-[250px] w-[500px] rounded-full bg-cyan-400/5 blur-3xl" />
          </div>

          <div className="relative z-10 space-y-6">
            <div className="mx-auto inline-flex h-12 w-12 items-center justify-center rounded-full bg-cyan-500/10 text-cyan-400 border border-cyan-500/20 mb-2">
              <ShieldCheck className="h-6 w-6" />
            </div>
            
            <h2 className="text-3xl font-bold tracking-tight sm:text-4xl text-foreground">
              Formulate with absolute precision
            </h2>
            
            <p className="mx-auto max-w-md text-muted-foreground text-sm sm:text-base leading-relaxed">
              Create folder collections, save favorites, log multi-peptide cycle schedules, and print laboratory fridge logs.
            </p>
            
            <div className="pt-4 flex justify-center">
              <Link
                href="/account"
                className={cn(
                  buttonVariants({ size: "lg" }),
                  "rounded-xl bg-gradient-to-r from-cyan-500 to-indigo-500 px-8 font-bold text-white shadow-lg shadow-cyan-500/25 hover:brightness-110 cursor-pointer h-11"
                )}
              >
                Get Started Free
                <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
