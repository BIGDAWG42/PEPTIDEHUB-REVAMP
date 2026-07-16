"use client";

import { useState, useEffect, useTransition } from "react";
import { 
  ArrowRight, 
  Beaker, 
  Clock, 
  Weight, 
  GitCompare,
  Activity, 
  ShieldCheck, 
  Flame, 
  Brain, 
  Dumbbell, 
  Sparkles,
  Thermometer
} from "lucide-react";
import Link from "next/link";
import { motion } from "framer-motion";
import { PageHeader } from "@/components/page-header";
import { SearchBar } from "@/components/search-bar";
import { GlassCard } from "@/components/glass-card";
import { Badge } from "@/components/ui/badge";
import { getPeptides, getCategories } from "./actions";
import { PEPTIDES_LIST } from "@/lib/peptides-data";
import { cn } from "@/lib/utils";

// Animation variants
const containerVariants = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: {
      staggerChildren: 0.03,
    },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 12 },
  show: { opacity: 1, y: 0, transition: { duration: 0.3, ease: "easeOut" as const } },
};

export function LibraryContent() {
  const [search, setSearch] = useState("");
  const [activeCategory, setActiveCategory] = useState("All");
  const [peptides, setPeptides] = useState<any[]>([]);
  const [categories, setCategories] = useState<string[]>(["All"]);
  const [compareIds, setCompareIds] = useState<string[]>([]);
  const [isPending, startTransition] = useTransition();

  // Load categories and comparison list on mount
  useEffect(() => {
    async function loadCategories() {
      const res = await getCategories();
      if (res.success && res.data) {
        const catNames = ["All", ...res.data.map((c: any) => c.name)];
        setCategories(catNames);
      }
    }
    loadCategories();

    const list = JSON.parse(localStorage.getItem("compareList") || "[]");
    setCompareIds(list);
  }, []);

  // Fetch peptides based on search and category filters
  useEffect(() => {
    const delayDebounce = setTimeout(() => {
      startTransition(async () => {
        const res = await getPeptides(search, activeCategory);
        if (res.success && res.data) {
          setPeptides(res.data);
        }
      });
    }, 150); // Small debounce for search inputs

    return () => clearTimeout(delayDebounce);
  }, [search, activeCategory]);

  // Dynamically compute the count of peptides in each category based on static list
  const categoryCounts = categories.reduce((acc, catName) => {
    if (catName === "All") {
      acc[catName] = PEPTIDES_LIST.length;
    } else {
      acc[catName] = PEPTIDES_LIST.filter(p => p.researchCategory === catName).length;
    }
    return acc;
  }, {} as Record<string, number>);

  const handleCompareToggle = (id: string, e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    
    const list = JSON.parse(localStorage.getItem("compareList") || "[]");
    let updated;
    
    if (list.includes(id)) {
      updated = list.filter((item: string) => item !== id);
    } else {
      if (list.length >= 3) {
        alert("You can compare a maximum of 3 peptides side-by-side.");
        return;
      }
      updated = [...list, id];
    }
    
    localStorage.setItem("compareList", JSON.stringify(updated));
    setCompareIds(updated);
  };

  return (
    <div>
      <PageHeader
        title="Peptide Library"
        description="Browse and search our comprehensive peptide research database"
      />

      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 items-start mt-6">
        {/* Sidebar Categories (Desktop) */}
        <div className="hidden md:block md:col-span-1 space-y-1 sticky top-24 self-start max-h-[75vh] overflow-y-auto pr-2 scrollbar-thin">
          <div className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider px-3 mb-2">
            RESEARCH CATEGORIES
          </div>
          {categories.map((cat) => {
            const isActive = activeCategory === cat;
            const count = categoryCounts[cat] || 0;
            return (
              <button
                key={cat}
                onClick={() => setActiveCategory(cat)}
                className={`w-full flex items-center justify-between text-left px-3 py-2.5 rounded-lg text-xs transition-all cursor-pointer border ${
                  isActive
                    ? "bg-cyan-500/10 border-cyan-500/30 text-cyan-400 font-bold"
                    : "border-transparent text-muted-foreground hover:bg-white/[0.02] hover:text-foreground"
                }`}
              >
                <span className="truncate pr-2">{cat}</span>
                <span className={`text-[10px] px-1.5 py-0.5 rounded-md font-mono ${
                  isActive ? "bg-cyan-500/20 text-cyan-400" : "bg-white/[0.04] text-muted-foreground"
                }`}>
                  {count}
                </span>
              </button>
            );
          })}
        </div>

        {/* Main Content Area */}
        <div className="md:col-span-3 space-y-6">
          <div className="flex flex-col sm:flex-row gap-4 sm:items-center sm:justify-between">
            <SearchBar
              placeholder="Search by name, aliases, or mechanisms..."
              value={search}
              onChange={setSearch}
              className="flex-1"
            />
            {/* Active search statistics */}
            <div className="text-xs text-muted-foreground font-mono self-end sm:self-center">
              SHOWING <span className="text-cyan-400 font-bold">{peptides.length}</span> COMPOUNDS
            </div>
          </div>

          {/* Swiper Categories (Mobile) */}
          <div className="md:hidden flex items-center overflow-x-auto pb-2 gap-2 scrollbar-none">
            {categories.map((cat) => {
              const isActive = activeCategory === cat;
              const count = categoryCounts[cat] || 0;
              return (
                <button
                  key={cat}
                  onClick={() => setActiveCategory(cat)}
                  className={`whitespace-nowrap rounded-full px-3.5 py-1.5 text-xs font-semibold transition-all cursor-pointer flex items-center gap-1.5 border ${
                    isActive
                      ? "bg-cyan-500/20 text-cyan-400 border-cyan-500/35"
                      : "border-white/[0.08] bg-white/[0.03] text-muted-foreground hover:bg-white/[0.06]"
                  }`}
                >
                  <span>{cat}</span>
                  <span className="text-[9px] bg-white/[0.06] px-1 rounded font-mono">
                    {count}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Grid Area */}
          {isPending ? (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {[1, 2, 3, 4, 5, 6].map((idx) => (
                <GlassCard key={idx} className="flex h-52 animate-pulse flex-col p-5">
                  <div className="flex justify-between items-start mb-3">
                    <div className="h-4 w-24 bg-white/[0.08] rounded" />
                    <div className="h-4 w-16 bg-white/[0.08] rounded" />
                  </div>
                  <div className="h-3 w-full bg-white/[0.04] rounded mb-2" />
                  <div className="h-3 w-5/6 bg-white/[0.04] rounded mb-4" />
                  <div className="mt-auto space-y-2">
                    <div className="h-2 w-full bg-white/[0.04] rounded" />
                    <div className="h-2 w-2/3 bg-white/[0.04] rounded" />
                  </div>
                </GlassCard>
              ))}
            </div>
          ) : (
            <motion.div
              variants={containerVariants}
              initial="hidden"
              animate="show"
              className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3"
            >
              {peptides.map((peptide) => {
                const isCompared = compareIds.includes(peptide.id) || compareIds.includes(peptide.name.toLowerCase());
                const catInfo = getCategoryInfo(peptide.researchCategory);
                const CategoryIcon = getCategoryIcon(peptide.researchCategory);

                return (
                  <motion.div key={peptide.id} variants={itemVariants} className="relative group h-full">
                    {/* Outer Glass Card Container */}
                    <GlassCard
                      hover
                      className={cn(
                        "flex h-full flex-col p-5 relative overflow-hidden transition-all duration-350",
                        isCompared && "border-cyan-500/40 ring-1 ring-cyan-500/10 shadow-[0_0_12px_rgba(6,182,212,0.15)]"
                      )}
                    >
                      {/* Subtle Interactive Card Glow Glare */}
                      <div className={cn(
                        "absolute inset-0 bg-gradient-to-tr opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none rounded-xl",
                        catInfo.accent === "cyan" ? "from-cyan-500/[0.03] via-cyan-500/[0.01] to-purple-500/[0.01]" :
                        catInfo.accent === "emerald" ? "from-emerald-500/[0.03] via-emerald-500/[0.01] to-teal-500/[0.01]" :
                        catInfo.accent === "amber" ? "from-amber-500/[0.03] via-amber-500/[0.01] to-orange-500/[0.01]" :
                        catInfo.accent === "purple" ? "from-purple-500/[0.03] via-purple-500/[0.01] to-indigo-500/[0.01]" :
                        catInfo.accent === "rose" ? "from-rose-500/[0.03] via-rose-500/[0.01] to-pink-500/[0.01]" :
                        "from-indigo-500/[0.03] via-indigo-500/[0.01] to-blue-500/[0.01]"
                      )} />

                      {/* Floating abstract chemical structure line */}
                      <div className="absolute right-[-20px] top-[-20px] opacity-[0.02] group-hover:opacity-[0.06] text-cyan-400 transition-all duration-500 pointer-events-none z-0">
                        <svg width="100" height="100" viewBox="0 0 100 100" fill="none" stroke="currentColor" strokeWidth="1.5">
                          <path d="M 30 20 L 50 10 L 70 20 L 70 40 L 50 50 L 30 40 Z" />
                          <path d="M 50 50 L 50 70 L 70 80 L 90 70 L 90 50 L 70 40" />
                          <circle cx="30" cy="20" r="3" fill="currentColor" />
                          <circle cx="50" cy="10" r="3" fill="currentColor" />
                          <circle cx="70" cy="20" r="3" fill="currentColor" />
                          <circle cx="70" cy="40" r="3" fill="currentColor" />
                          <circle cx="50" cy="50" r="3" fill="currentColor" />
                          <circle cx="30" cy="40" r="3" fill="currentColor" />
                          <circle cx="50" cy="70" r="3" fill="currentColor" />
                          <circle cx="70" cy="80" r="3" fill="currentColor" />
                        </svg>
                      </div>

                      {/* Invisible Absolute Link backing the whole card click */}
                      <Link
                        href={`/library/${peptide.name.toLowerCase()}`}
                        className="absolute inset-0 z-0 cursor-pointer"
                      />

                      {/* Card Header Content */}
                      <div className="mb-3.5 flex items-start justify-between relative z-10 pointer-events-none">
                        <div className="flex items-start gap-2.5">
                          <div className={cn("p-1.5 rounded-lg border shrink-0 mt-0.5", catInfo.color)}>
                            <CategoryIcon className="h-3.5 w-3.5" />
                          </div>
                          <div>
                            <h3 className="font-bold tracking-tight text-foreground text-sm group-hover:text-cyan-400 transition-colors line-clamp-1">{peptide.name}</h3>
                            <span className="text-[9px] text-muted-foreground block mt-0.5 line-clamp-1">{peptide.researchCategory}</span>
                          </div>
                        </div>
                        <Badge
                          variant="outline"
                          className="text-[9px] border-cyan-500/20 bg-cyan-500/[0.02] text-cyan-400 px-1.5 py-0 font-medium shrink-0"
                        >
                          {peptide.researchStatus.split(" ")[0]}
                        </Badge>
                      </div>

                      {/* Description */}
                      <p className="flex-1 text-xs leading-relaxed text-muted-foreground line-clamp-3 relative z-10 pointer-events-none">
                        {peptide.description}
                      </p>

                      {/* Storage & Stability Specifications */}
                      <div className="mt-4 space-y-2 relative z-10 pointer-events-none font-mono text-[9px] text-muted-foreground border-t border-white/[0.04] pt-3">
                        <div className="flex items-center gap-2">
                          <Thermometer className="h-3.5 w-3.5 text-cyan-400/80 shrink-0" />
                          <span className="truncate" title={peptide.storageInformation}>
                            {peptide.storageInformation}
                          </span>
                        </div>
                        <div className="flex items-center gap-2">
                          <Clock className="h-3.5 w-3.5 text-indigo-400/80 shrink-0" />
                          <span className="truncate" title={peptide.stabilityInformation}>
                            {peptide.stabilityInformation}
                          </span>
                        </div>
                      </div>

                      {/* Bottom Actions Row */}
                      <div className="mt-4 pt-3.5 border-t border-white/[0.04] flex items-center justify-between relative z-10">
                        <span className="inline-flex items-center text-xs font-semibold text-cyan-400 pointer-events-none">
                          View Profile <ArrowRight className="ml-1 h-3.5 w-3.5 group-hover:translate-x-1 transition-transform" />
                        </span>

                        {/* Compare Button */}
                        <button
                          onClick={(e) => handleCompareToggle(peptide.id, e)}
                          className={`flex h-7 w-7 items-center justify-center rounded-lg border transition-all cursor-pointer ${
                            isCompared
                              ? "bg-cyan-500/20 border-cyan-500/35 text-cyan-400 shadow-[0_0_8px_rgba(6,182,212,0.2)]"
                              : "border-white/[0.08] bg-white/[0.02] text-muted-foreground hover:bg-white/[0.06] hover:text-foreground"
                          }`}
                          title={isCompared ? "Remove from Compare" : "Add to Compare"}
                        >
                          <GitCompare className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </GlassCard>
                  </motion.div>
                );
              })}
            </motion.div>
          )}
        </div>
      </div>

      {!isPending && peptides.length === 0 && (
        <div className="mt-12 flex flex-col items-center text-center">
          <Beaker className="h-12 w-12 text-muted-foreground/40" />
          <p className="mt-4 font-semibold text-foreground text-sm">No peptides found</p>
          <p className="mt-1 text-xs text-muted-foreground">Try a different search query or category</p>
        </div>
      )}
    </div>
  );
}

// Visual category decorations helper
function getCategoryInfo(category: string) {
  const cat = category.toLowerCase();
  if (cat.includes("secretagogue") || cat.includes("ghs") || cat.includes("ghrh")) {
    return {
      color: "text-cyan-400 border-cyan-500/20 bg-cyan-500/5",
      accent: "cyan"
    };
  }
  if (cat.includes("recovery") || cat.includes("healing") || cat.includes("repair")) {
    return {
      color: "text-emerald-400 border-emerald-500/20 bg-emerald-500/5",
      accent: "emerald"
    };
  }
  if (cat.includes("fat loss") || cat.includes("metab") || cat.includes("glp-1") || cat.includes("incretin")) {
    return {
      color: "text-amber-400 border-amber-500/20 bg-amber-500/5",
      accent: "amber"
    };
  }
  if (cat.includes("cognitive") || cat.includes("neuro")) {
    return {
      color: "text-purple-400 border-purple-500/20 bg-purple-500/5",
      accent: "purple"
    };
  }
  if (cat.includes("muscle") || cat.includes("myostatin")) {
    return {
      color: "text-rose-400 border-rose-500/20 bg-rose-500/5",
      accent: "rose"
    };
  }
  return {
    color: "text-indigo-400 border-indigo-500/20 bg-indigo-500/5",
    accent: "indigo"
  };
}

// Category-specific Lucide icon retriever
function getCategoryIcon(category: string) {
  const cat = category.toLowerCase();
  if (cat.includes("secretagogue") || cat.includes("ghs") || cat.includes("ghrh")) {
    return Sparkles;
  }
  if (cat.includes("recovery") || cat.includes("healing") || cat.includes("repair")) {
    return ShieldCheck;
  }
  if (cat.includes("fat loss") || cat.includes("metab") || cat.includes("glp-1") || cat.includes("incretin")) {
    return Flame;
  }
  if (cat.includes("cognitive") || cat.includes("neuro")) {
    return Brain;
  }
  if (cat.includes("muscle") || cat.includes("myostatin")) {
    return Dumbbell;
  }
  return Activity;
}


