"use client";

import { useState, useEffect, useTransition } from "react";
import { 
  ExternalLink, 
  Calendar, 
  Users, 
  FlaskConical, 
  BookOpen, 
  Binary, 
  FileText,
  Activity,
  ShieldCheck,
  Flame,
  Brain,
  Dumbbell,
  Sparkles
} from "lucide-react";
import { motion } from "framer-motion";
import { PageHeader } from "@/components/page-header";
import { SearchBar } from "@/components/search-bar";
import { GlassCard } from "@/components/glass-card";
import { Badge } from "@/components/ui/badge";
import { getStudies } from "../library/actions";
import { STUDIES_LIST } from "@/lib/studies-data";
import { PEPTIDES_LIST } from "@/lib/peptides-data";
import { cn } from "@/lib/utils";

const STUDY_TYPES = ["All", "Review", "Original Research", "Meta-Analysis", "Clinical Trial"];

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

export function ResearchContent() {
  const [search, setSearch] = useState("");
  const [activeType, setActiveType] = useState("All");
  const [studies, setStudies] = useState<any[]>([]);
  const [isPending, startTransition] = useTransition();

  // Fetch studies on mount and filters change
  useEffect(() => {
    const delayDebounce = setTimeout(() => {
      startTransition(async () => {
        const res = await getStudies(search, activeType);
        if (res.success && res.data) {
          setStudies(res.data);
        }
      });
    }, 150); // Small debounce for search inputs

    return () => clearTimeout(delayDebounce);
  }, [search, activeType]);

  // Dynamically compute the count of studies in each type based on combined list
  const combinedAll = [...STUDIES_LIST];
  const getDynamicStudyType = (category: string) => {
    const cat = category.toLowerCase();
    if (cat.includes("fat loss") || cat.includes("metab") || cat.includes("glp-1") || cat.includes("incretin") || cat.includes("diabetes")) {
      return "Review";
    }
    return "Original Research";
  };

  PEPTIDES_LIST.forEach(p => {
    const hasStudy = combinedAll.some(s => s.peptide.toLowerCase() === p.name.toLowerCase());
    if (!hasStudy) {
      combinedAll.push({
        id: `dynamic-study-${p.id}`,
        title: "",
        authors: "",
        year: 2025,
        type: getDynamicStudyType(p.researchCategory),
        peptide: p.name,
        summary: "",
        pmid: "",
      });
    }
  });

  const typeCounts = STUDY_TYPES.reduce((acc, typeName) => {
    if (typeName === "All") {
      acc[typeName] = combinedAll.length;
    } else {
      acc[typeName] = combinedAll.filter(s => s.type === typeName).length;
    }
    return acc;
  }, {} as Record<string, number>);

  return (
    <div>
      <PageHeader
        title="Research Database"
        description="Search peer-reviewed medical publications and clinical trials from PubMed"
      />

      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 items-start mt-6">
        {/* Sidebar Study Types (Desktop) */}
        <div className="hidden md:block md:col-span-1 space-y-1 sticky top-24 self-start max-h-[75vh] overflow-y-auto pr-2 scrollbar-thin">
          <div className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider px-3 mb-2">
            STUDY TYPES
          </div>
          {STUDY_TYPES.map((type) => {
            const isActive = activeType === type;
            const count = typeCounts[type] || 0;
            const TypeIcon = getStudyTypeIcon(type);
            const colorClass = getStudyTypeColor(type);

            return (
              <button
                key={type}
                onClick={() => setActiveType(type)}
                className={`w-full flex items-center justify-between text-left px-3 py-2.5 rounded-lg text-xs transition-all cursor-pointer border ${
                  isActive
                    ? "bg-emerald-500/10 border-emerald-500/30 text-emerald-400 font-bold"
                    : "border-transparent text-muted-foreground hover:bg-white/[0.02] hover:text-foreground"
                }`}
              >
                <span className="flex items-center gap-2 truncate pr-2">
                  <TypeIcon className={cn("h-3.5 w-3.5", isActive ? "text-emerald-400" : "text-muted-foreground")} />
                  {type}
                </span>
                <span className={`text-[10px] px-1.5 py-0.5 rounded-md font-mono ${
                  isActive ? "bg-emerald-500/20 text-emerald-400" : "bg-white/[0.04] text-muted-foreground"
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
              placeholder="Search studies by title, peptide, keyword, or author..."
              value={search}
              onChange={setSearch}
              className="flex-1"
            />
            {/* Active search statistics */}
            <div className="text-xs text-muted-foreground font-mono self-end sm:self-center">
              SHOWING <span className="text-emerald-400 font-bold">{studies.length}</span> PUBLICATIONS
            </div>
          </div>

          {/* Swiper Study Types (Mobile) */}
          <div className="md:hidden flex items-center overflow-x-auto pb-2 gap-2 scrollbar-none">
            {STUDY_TYPES.map((type) => {
              const isActive = activeType === type;
              const count = typeCounts[type] || 0;
              return (
                <button
                  key={type}
                  onClick={() => setActiveType(type)}
                  className={`whitespace-nowrap rounded-full px-3.5 py-1.5 text-xs font-semibold transition-all cursor-pointer flex items-center gap-1.5 border ${
                    isActive
                      ? "bg-emerald-500/20 text-emerald-400 border-emerald-500/35"
                      : "border-white/[0.08] bg-white/[0.03] text-muted-foreground hover:bg-white/[0.06]"
                  }`}
                >
                  <span>{type}</span>
                  <span className="text-[9px] bg-white/[0.06] px-1 rounded font-mono">
                    {count}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Grid Area */}
          {isPending ? (
            <div className="space-y-4">
              {[1, 2, 3, 4].map((idx) => (
                <GlassCard key={idx} className="flex h-36 animate-pulse flex-col p-5">
                  <div className="h-4 w-32 bg-white/[0.08] rounded mb-3" />
                  <div className="h-3 w-full bg-white/[0.04] rounded mb-2" />
                  <div className="h-3 w-4/5 bg-white/[0.04] rounded mb-4" />
                  <div className="mt-auto flex gap-4">
                    <div className="h-3 w-20 bg-white/[0.06] rounded" />
                    <div className="h-3 w-16 bg-white/[0.06] rounded" />
                  </div>
                </GlassCard>
              ))}
            </div>
          ) : (
            <motion.div
              variants={containerVariants}
              initial="hidden"
              animate="show"
              className="space-y-4"
            >
              {studies.map((study) => {
                const TypeIcon = getStudyTypeIcon(study.type);
                const colorClass = getStudyTypeColor(study.type);

                return (
                  <motion.div key={study.id} variants={itemVariants}>
                    <GlassCard hover className="p-5 relative overflow-hidden group">
                      {/* Subtle hover gradient glare */}
                      <div className="absolute inset-0 bg-gradient-to-tr from-emerald-500/0 via-emerald-500/[0.015] to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none rounded-xl" />

                      <div className="flex flex-wrap items-center gap-2 relative z-10">
                        <div className={cn("flex items-center gap-1 text-[10px] font-medium border px-2 py-0.5 rounded-full", colorClass)}>
                          <TypeIcon className="h-3 w-3 shrink-0" />
                          <span>{study.type}</span>
                        </div>
                        <Badge variant="secondary" className="text-[10px] font-medium bg-white/[0.04] text-muted-foreground border border-white/[0.04]">
                          {study.peptide}
                        </Badge>
                      </div>

                      <h3 className="mt-3 font-semibold leading-snug tracking-tight text-foreground text-sm group-hover:text-emerald-400 transition-colors relative z-10">
                        {study.title}
                      </h3>

                      <p className="mt-2 text-xs leading-relaxed text-muted-foreground relative z-10">
                        {study.summary}
                      </p>

                      <div className="mt-4 flex flex-wrap items-center gap-4 text-[10px] text-muted-foreground relative z-10 font-mono border-t border-white/[0.02] pt-3">
                        <span className="flex items-center gap-1">
                          <Users className="h-3 w-3 text-emerald-500/80" /> {study.authors}
                        </span>
                        <span className="flex items-center gap-1">
                          <Calendar className="h-3 w-3 text-indigo-500/80" /> {study.year}
                        </span>
                        <a
                          href={`https://pubmed.ncbi.nlm.nih.gov/${study.pmid}/`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="ml-auto flex items-center gap-1 text-cyan-400 hover:text-cyan-300 hover:underline cursor-pointer font-sans font-semibold text-xs transition-colors"
                        >
                          <ExternalLink className="h-3.5 w-3.5" /> View on PubMed
                        </a>
                      </div>
                    </GlassCard>
                  </motion.div>
                );
              })}
            </motion.div>
          )}
        </div>
      </div>

      {!isPending && studies.length === 0 && (
        <div className="text-center py-12 flex flex-col items-center justify-center">
          <FlaskConical className="h-12 w-12 text-muted-foreground/35 mb-2" />
          <h4 className="font-semibold text-foreground text-sm">No studies match filters</h4>
          <p className="text-xs text-muted-foreground mt-1">Try resetting search parameters</p>
        </div>
      )}
    </div>
  );
}

// Study Type Icon retriever
function getStudyTypeIcon(type: string) {
  switch (type) {
    case "Review": return BookOpen;
    case "Original Research": return FlaskConical;
    case "Meta-Analysis": return Binary;
    case "Clinical Trial": return Users;
    default: return FileText;
  }
}

// Study Type color styling helper
function getStudyTypeColor(type: string) {
  switch (type) {
    case "Review": return "text-cyan-400 border-cyan-500/20 bg-cyan-500/5";
    case "Original Research": return "text-emerald-400 border-emerald-500/20 bg-emerald-500/5";
    case "Meta-Analysis": return "text-purple-400 border-purple-500/20 bg-purple-500/5";
    case "Clinical Trial": return "text-rose-400 border-rose-500/20 bg-rose-500/5";
    default: return "text-indigo-400 border-indigo-500/20 bg-indigo-500/5";
  }
}
