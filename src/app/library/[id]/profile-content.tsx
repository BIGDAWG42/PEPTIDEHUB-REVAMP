"use client";

import { useState, useEffect } from "react";
import {
  ArrowLeft,
  Dna,
  Clock,
  ExternalLink,
  Bookmark,
  Share2,
  GitCompare,
  BookOpen,
  Thermometer,
  ShieldAlert,
  Binary,
  Layers,
  Sparkles,
} from "lucide-react";
import Link from "next/link";
import { GlassCard } from "@/components/glass-card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

interface ProfileContentProps {
  peptide: any;
}

export function ProfileContent({ peptide }: ProfileContentProps) {
  const [isBookmarked, setIsBookmarked] = useState(false);
  const [isCopied, setIsCopied] = useState(false);
  const [isCompared, setIsCompared] = useState(false);

  // Check initial state from localStorage (simulated client features)
  useEffect(() => {
    const bookmarks = JSON.parse(localStorage.getItem("bookmarks") || "[]");
    setIsBookmarked(bookmarks.includes(peptide.id));

    const compareList = JSON.parse(localStorage.getItem("compareList") || "[]");
    setIsCompared(compareList.includes(peptide.id));
  }, [peptide.id]);

  const handleBookmark = () => {
    const bookmarks = JSON.parse(localStorage.getItem("bookmarks") || "[]");
    if (isBookmarked) {
      const updated = bookmarks.filter((id: string) => id !== peptide.id);
      localStorage.setItem("bookmarks", JSON.stringify(updated));
      setIsBookmarked(false);
    } else {
      bookmarks.push(peptide.id);
      localStorage.setItem("bookmarks", JSON.stringify(bookmarks));
      setIsBookmarked(true);
    }
  };

  const handleShare = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setIsCopied(true);
      setTimeout(() => setIsCopied(false), 2000);
    } catch (err) {
      console.error("Failed to copy link:", err);
    }
  };

  const handleCompare = () => {
    const compareList = JSON.parse(localStorage.getItem("compareList") || "[]");
    if (isCompared) {
      const updated = compareList.filter((id: string) => id !== peptide.id);
      localStorage.setItem("compareList", JSON.stringify(updated));
      setIsCompared(false);
    } else {
      if (compareList.length >= 3) {
        alert("You can compare a maximum of 3 peptides at a time.");
        return;
      }
      compareList.push(peptide.id);
      localStorage.setItem("compareList", JSON.stringify(compareList));
      setIsCompared(true);
    }
  };

  return (
    <div className="space-y-6">
      {/* Back navigation & Actions */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <Link
          href="/library"
          className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Library
        </Link>

        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={handleBookmark}
            className={`rounded-lg border-white/[0.08] bg-white/[0.03] transition-all cursor-pointer ${
              isBookmarked ? "text-amber-400 border-amber-500/30 bg-amber-500/5" : ""
            }`}
          >
            <Bookmark className={`h-4 w-4 mr-1.5 ${isBookmarked ? "fill-amber-400" : ""}`} />
            {isBookmarked ? "Saved" : "Save"}
          </Button>

          <Button
            variant="outline"
            size="sm"
            onClick={handleCompare}
            className={`rounded-lg border-white/[0.08] bg-white/[0.03] transition-all cursor-pointer ${
              isCompared ? "text-cyan-400 border-cyan-500/30 bg-cyan-500/5" : ""
            }`}
          >
            <GitCompare className="h-4 w-4 mr-1.5" />
            {isCompared ? "In Compare" : "Compare"}
          </Button>

          <Button
            variant="outline"
            size="sm"
            onClick={handleShare}
            className="rounded-lg border-white/[0.08] bg-white/[0.03] cursor-pointer"
          >
            <Share2 className="h-4 w-4 mr-1.5" />
            {isCopied ? "Link Copied!" : "Share"}
          </Button>
        </div>
      </div>

      {/* Main Profile Header */}
      <GlassCard className="p-6 md:p-8" glow neon>
        <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-6">
          <div className="flex flex-col md:flex-row gap-6 flex-1">
            {/* Molecular Node Graph Visualizer */}
            <div className="relative h-28 w-28 shrink-0 hidden md:flex items-center justify-center overflow-hidden rounded-xl border border-white/[0.08] bg-white/[0.01]">
              <svg width="112" height="112" viewBox="0 0 100 100" fill="none" stroke="currentColor" className="text-cyan-400/20 w-full h-full p-2">
                <path d="M20 50 L40 30 L60 30 L80 50 L60 70 L40 70 Z" strokeWidth="1.2" />
                <path d="M40 30 L50 15 L60 30" strokeWidth="1.2" />
                <path d="M40 70 L50 85 L60 70" strokeWidth="1.2" />
                <path d="M20 50 L5 50" strokeWidth="1.2" strokeDasharray="2 2" />
                <path d="M80 50 L95 50" strokeWidth="1.2" strokeDasharray="2 2" />
                
                {/* Nodes */}
                <circle cx="20" cy="50" r="4.5" fill="#06B6D4" className="animate-pulse" />
                <circle cx="40" cy="30" r="3.5" fill="#8B5CF6" />
                <circle cx="60" cy="30" r="3.5" fill="#06B6D4" />
                <circle cx="80" cy="50" r="4.5" fill="#8B5CF6" className="animate-pulse" style={{ animationDelay: "1s" }} />
                <circle cx="60" cy="70" r="3.5" fill="#06B6D4" />
                <circle cx="40" cy="70" r="3.5" fill="#8B5CF6" />
                <circle cx="50" cy="15" r="3" fill="#cbd5e1" />
                <circle cx="50" cy="85" r="3" fill="#cbd5e1" />
              </svg>
              <div className="absolute inset-0 bg-gradient-to-tr from-cyan-500/5 via-transparent to-purple-500/5 pointer-events-none" />
            </div>

            <div className="space-y-3 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <Badge variant="outline" className="border-cyan-500/30 text-cyan-400 text-xs px-2.5 py-0.5 font-medium">
                  {peptide.researchCategory}
                </Badge>
                <Badge variant="secondary" className="text-xs px-2.5 py-0.5 font-medium">
                  {peptide.researchStatus.split(" ")[0]}
                </Badge>
              </div>
              <h1 className="text-3xl md:text-4xl font-bold tracking-tight text-foreground">{peptide.name}</h1>
              
              {peptide.commonNames && peptide.commonNames.length > 0 && (
                <p className="text-sm text-muted-foreground">
                  <span className="font-semibold text-foreground/80">Common Names:</span>{" "}
                  {peptide.commonNames.join(", ")}
                </p>
              )}
              
              {peptide.aliases && peptide.aliases.length > 0 && (
                <p className="text-sm text-muted-foreground">
                  <span className="font-semibold text-foreground/80">Aliases:</span>{" "}
                  {peptide.aliases.join(", ")}
                </p>
              )}
            </div>
          </div>

          {/* CAS and Weight card */}
          <div className="grid grid-cols-2 md:flex md:flex-col gap-4 min-w-[200px] border-t md:border-t-0 md:border-l border-white/[0.06] pt-6 md:pt-0 md:pl-6">
            <div className="space-y-1">
              <span className="text-[10px] uppercase tracking-wider text-muted-foreground font-semibold">CAS Number</span>
              <p className="font-mono text-sm text-foreground">{peptide.casNumber}</p>
            </div>
            <div className="space-y-1">
              <span className="text-[10px] uppercase tracking-wider text-muted-foreground font-semibold">Molecular Weight</span>
              <p className="font-mono text-sm text-foreground">{peptide.molecularWeight}</p>
            </div>
          </div>
        </div>

        <div className="mt-8 border-t border-white/[0.06] pt-6">
          <h2 className="text-lg font-semibold tracking-tight text-foreground mb-2.5">Compound Summary</h2>
          <p className="text-sm leading-relaxed text-muted-foreground">{peptide.description}</p>
        </div>
      </GlassCard>

      {/* Specifications grid */}
      <div className="grid gap-6 md:grid-cols-2">
        {/* Specs column */}
        <div className="space-y-6">
          {/* Mechanism of Action */}
          <GlassCard className="p-6" glow>
            <div className="flex items-center gap-2 mb-4">
              <div className="rounded-lg bg-cyan-500/10 p-2 text-cyan-400">
                <Dna className="h-5 w-5" />
              </div>
              <h2 className="text-lg font-semibold tracking-tight text-foreground">Mechanism of Action</h2>
            </div>
            <p className="text-sm leading-relaxed text-muted-foreground">{peptide.mechanismOfAction}</p>
          </GlassCard>

          {/* Storage & Handling */}
          <GlassCard className="p-6" glow>
            <div className="flex items-center gap-2 mb-4">
              <div className="rounded-lg bg-teal-500/10 p-2 text-teal-400">
                <Thermometer className="h-5 w-5" />
              </div>
              <h2 className="text-lg font-semibold tracking-tight text-foreground">Storage & Handling</h2>
            </div>
            <div className="space-y-4">
              <div>
                <h4 className="text-xs font-semibold text-foreground/80 uppercase tracking-wider mb-1">Temperature Protocols</h4>
                <p className="text-sm text-muted-foreground">{peptide.storageInformation}</p>
              </div>
              <div>
                <h4 className="text-xs font-semibold text-foreground/80 uppercase tracking-wider mb-1">Stability & Handling</h4>
                <p className="text-sm text-muted-foreground">{peptide.stabilityInformation}</p>
              </div>
            </div>
          </GlassCard>
        </div>

        {/* Safety & Studies column */}
        <div className="space-y-6">
          {/* Research Status & Safety */}
          <GlassCard className="p-6" glow>
            <div className="flex items-center gap-2 mb-4">
              <div className="rounded-lg bg-red-500/10 p-2 text-red-400">
                <ShieldAlert className="h-5 w-5" />
              </div>
              <h2 className="text-lg font-semibold tracking-tight text-foreground">Safety & Status</h2>
            </div>
            <div className="space-y-4">
              <div>
                <h4 className="text-xs font-semibold text-foreground/80 uppercase tracking-wider mb-1">Regulatory Classification</h4>
                <p className="text-sm text-muted-foreground">{peptide.researchStatus}</p>
              </div>
              <div>
                <h4 className="text-xs font-semibold text-foreground/80 uppercase tracking-wider mb-1">Laboratory Safety</h4>
                <p className="text-sm text-muted-foreground">{peptide.safetyInformation}</p>
              </div>
            </div>
          </GlassCard>

          {/* Biological Specs */}
          <GlassCard className="p-6" glow>
            <div className="flex items-center gap-2 mb-4">
              <div className="rounded-lg bg-purple-500/10 p-2 text-purple-400">
                <Layers className="h-5 w-5" />
              </div>
              <h2 className="text-lg font-semibold tracking-tight text-foreground">Kinetic Specifications</h2>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <h4 className="text-xs font-semibold text-foreground/80 uppercase tracking-wider mb-1">Half-life</h4>
                <p className="text-sm text-muted-foreground">{peptide.halfLife}</p>
              </div>
              <div>
                <h4 className="text-xs font-semibold text-foreground/80 uppercase tracking-wider mb-1">CAS Registry</h4>
                <p className="text-sm text-muted-foreground font-mono">{peptide.casNumber}</p>
              </div>
            </div>
          </GlassCard>
        </div>
      </div>

      {/* Publications / Studies */}
      <GlassCard className="p-6 md:p-8" glow>
        <div className="flex items-center gap-2 mb-6">
          <div className="rounded-lg bg-emerald-500/10 p-2 text-emerald-400">
            <BookOpen className="h-5 w-5" />
          </div>
          <h2 className="text-xl font-bold tracking-tight text-foreground">Reference Publications</h2>
        </div>

        {peptide.studies && peptide.studies.length > 0 ? (
          <div className="space-y-6">
            {peptide.studies.map((study: any, idx: number) => (
              <div
                key={study.id}
                className={`pt-6 ${idx !== 0 ? "border-t border-white/[0.06]" : ""}`}
              >
                <div className="flex flex-wrap items-start justify-between gap-4 mb-2">
                  <div>
                    <h3 className="font-semibold text-base leading-snug text-foreground/90">{study.title}</h3>
                    <p className="text-xs text-muted-foreground mt-1">
                      {study.authors} — <span className="font-semibold">{study.publicationYear}</span>
                    </p>
                  </div>
                  <Badge variant="outline" className="border-emerald-500/30 text-emerald-400 text-[10px]">
                    {study.studyType}
                  </Badge>
                </div>
                <p className="text-sm leading-relaxed text-muted-foreground mb-4">{study.summary}</p>
                <a
                  href={study.referenceUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-cyan-400 hover:text-cyan-300 transition-colors"
                >
                  <ExternalLink className="h-3.5 w-3.5" />
                  View on PubMed (PMID: {study.pubmedId})
                </a>
              </div>
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-center text-center py-8">
            <BookOpen className="h-10 w-10 text-muted-foreground/30" />
            <p className="mt-3 text-sm text-muted-foreground">No linked references found for this compound.</p>
          </div>
        )}
      </GlassCard>

      {/* Research Benefits Box */}
      <GlassCard className="p-6 md:p-8" glow>
        <div className="flex items-center gap-2 mb-4">
          <div className="rounded-lg bg-cyan-500/10 p-2 text-cyan-400">
            <Sparkles className="h-5 w-5" />
          </div>
          <h2 className="text-xl font-bold tracking-tight text-foreground">Benefits</h2>
        </div>

        <ul className="space-y-3 pl-2">
          {getPeptideBenefits(peptide.id || peptide.name, peptide.researchCategory).map((benefit, index) => (
            <li key={index} className="flex items-start gap-2.5 text-sm text-muted-foreground">
              <span className="text-cyan-400 mt-1 select-none font-bold">—</span>
              <span className="leading-relaxed">{benefit}</span>
            </li>
          ))}
        </ul>
      </GlassCard>

      {/* Disclaimer */}
      <GlassCard className="p-5 border-amber-500/10 bg-amber-500/[0.01]">
        <div className="flex gap-3">
          <ShieldAlert className="h-5 w-5 text-amber-500 shrink-0 mt-0.5" />
          <div className="space-y-1">
            <h4 className="text-sm font-semibold text-foreground/90">Educational & Laboratory Research Disclaimer</h4>
            <p className="text-xs leading-relaxed text-muted-foreground">
              This peptide profile is provided exclusively for educational and laboratory research purposes. This compound is investigational and has not been approved for human clinical use by regulatory health authorities. Under no circumstances should this information be interpreted as medical advice or clinical guidelines.
            </p>
          </div>
        </div>
      </GlassCard>
    </div>
  );
}

function getPeptideBenefits(id: string, category: string): string[] {
  const cleanId = id.toLowerCase().trim();
  
  const benefitsMap: Record<string, string[]> = {
    "ghrp-2": [
      "Stimulates growth hormone release",
      "Supports muscle growth",
      "Aids recovery",
      "Improves sleep quality",
      "Increases appetite"
    ],
    "ghrp-6": [
      "Stimulates growth hormone release",
      "Supports muscle growth",
      "Increases appetite significantly",
      "Aids tissue repair",
      "Supports joint health"
    ],
    "hexarelin": [
      "Stimulates growth hormone release",
      "Protects heart tissue",
      "Accelerates muscle recovery",
      "Supports bone density",
      "Aids joint healing"
    ],
    "ipamorelin": [
      "Stimulates growth hormone release",
      "Supports fat loss",
      "Improves sleep quality",
      "Promotes muscle growth",
      "Does not increase appetite"
    ],
    "cjc-1295-no-dac": [
      "Stimulates growth hormone release",
      "Supports fat loss",
      "Promotes muscle growth",
      "Speeds up recovery times"
    ],
    "cjc-1295-dac": [
      "Provides long-acting growth hormone release",
      "Elevates IGF-1 levels",
      "Supports muscle recovery",
      "Promotes cellular repair"
    ],
    "sermorelin": [
      "Stimulates natural growth hormone release",
      "Improves sleep quality",
      "Supports recovery",
      "Boosts energy levels"
    ],
    "bpc-157": [
      "Accelerates tendon and ligament repair",
      "Supports gut and stomach healing",
      "Reduces tissue inflammation",
      "Promotes blood vessel growth"
    ],
    "tb-500": [
      "Speeds up muscle recovery",
      "Promotes cell migration",
      "Reduces joint stiffness",
      "Supports hair growth"
    ],
    "5-amino-1mq": [
      "Accelerates fat cell metabolism",
      "Supports muscle regeneration",
      "Boosts cellular NAD+ levels",
      "Promotes cellular energy output"
    ],
    "semax": [
      "Improves focus and memory",
      "Supports brain cell protection",
      "Boosts BDNF levels",
      "Helps regulate mood"
    ],
    "selank": [
      "Reduces anxiety and stress",
      "Improves memory and focus",
      "Supports immune function",
      "Improves sleep quality"
    ],
    "melanotan-ii": [
      "Increases skin pigmentation",
      "Boosts libido",
      "Suppresses appetite",
      "Provides UV protection"
    ],
    "epitalon": [
      "Regulates melatonin and sleep cycles",
      "Supports cellular lifespan extension",
      "Reduces oxidative stress",
      "Supports immune health"
    ],
    "vasopressin": [
      "Regulates water retention in kidneys",
      "Constricts blood vessels to raise blood pressure",
      "Supports endocrine osmotic balance"
    ],
    "glucagon": [
      "Stimulates glucose release from liver glycogen stores",
      "Raises blood sugar during hypoglycemia",
      "Supports metabolic glucose balancing"
    ],
    "calcitonin": [
      "Reduces blood calcium levels",
      "Inhibits bone resorption by osteoclasts",
      "Promotes calcium storage in bones"
    ],
    "oxytocin": [
      "Promotes social bonding and trust",
      "Stimulates uterine contractions and lactation",
      "Reduces anxiety and stress levels"
    ],
    "cibinetide": [
      "Activates innate repair receptor for nerve protection",
      "Reduces inflammatory neuropathic pain",
      "Speeds up tissue repair in nervous pathways"
    ]
  };

  if (benefitsMap[cleanId]) {
    return benefitsMap[cleanId];
  }

  // Fallbacks by Category
  const cat = category.toLowerCase().trim();
  if (cat.includes("secretagogue") || cat.includes("ghs")) {
    return [
      "Stimulates growth hormone release",
      "Supports muscle growth and lean mass",
      "Aids in cellular repair and injury recovery",
      "Increases appetite via ghrelin mimetic pathways",
      "Improves deep sleep quality"
    ];
  }
  if (cat.includes("ghrh")) {
    return [
      "Stimulates pituitary release of growth hormone",
      "Supports muscle tissue growth and recovery",
      "Aids in fat reduction and abdominal lipolysis",
      "Promotes cellular regeneration and protein synthesis"
    ];
  }
  if (cat.includes("recovery") || cat.includes("healing") || cat.includes("repair")) {
    return [
      "Accelerates tissue healing in tendons, ligaments, and muscle fibers",
      "Reduces systemic and localized inflammation",
      "Promotes cell migration and tissue remodeling",
      "Supports skin health, collagen synthesis, and wound recovery"
    ];
  }
  if (cat.includes("fat loss") || cat.includes("metab")) {
    return [
      "Accelerates fat metabolism and lipid breakdown",
      "Prevents new fat cell accumulation",
      "Enhances cellular energy expenditure and ATP output",
      "Improves general metabolic parameters"
    ];
  }
  if (cat.includes("glp-1") || cat.includes("incretin")) {
    return [
      "Suppresses appetite and delays gastric emptying",
      "Stimulates glucose-dependent insulin secretion",
      "Aids in body weight reduction and glycemic control",
      "Improves insulin sensitivity and reduces cardiovascular risk"
    ];
  }
  if (cat.includes("muscle") || cat.includes("myostatin")) {
    return [
      "Inhibits myostatin to allow muscle growth",
      "Supports muscle fiber hypertrophy and power output",
      "Helps prevent muscle wasting and dystrophy",
      "Enhances lean muscle mass index"
    ];
  }
  if (cat.includes("mitochondrial") || cat.includes("longevity")) {
    return [
      "Improves mitochondrial function and ATP production",
      "Reduces cellular oxidative stress and aging markers",
      "Supports organ health and cellular longevity",
      "Regulates pineal gland cycles and cell life extension"
    ];
  }
  if (cat.includes("cognitive") || cat.includes("neuro")) {
    return [
      "Enhances cognitive focus, memory, and learning speed",
      "Protects neurons from degeneration and oxidative stress",
      "Promotes BDNF and NGF expression in brain cells",
      "Helps balance neurotransmitter levels"
    ];
  }
  if (cat.includes("immune")) {
    return [
      "Modulates immune response and cell-mediated immunity",
      "Enhances T-cell differentiation and maturation",
      "Exhibits broad anti-pathogenic or anti-viral qualities",
      "Supports recovery from chronic immune stress"
    ];
  }
  if (cat.includes("skin") || cat.includes("hair")) {
    return [
      "Stimulates melanin synthesis for skin pigmentation",
      "Offers photoprotective properties against UV exposure",
      "Suppresses appetite and supports lipolysis",
      "Improves erectile response and sexual arousal"
    ];
  }
  if (cat.includes("sexual")) {
    return [
      "Stimulates release of gonadotropins (LH and FSH)",
      "Supports testosterone production and reproductive health",
      "Promotes social bonding, empathy, and mood regulation",
      "Reduces systemic stress and cortisol levels"
    ];
  }
  if (cat.includes("diabetes")) {
    return [
      "Regulates glucose uptake and lowers blood sugar levels",
      "Supports carbohydrate and lipid storage in cells",
      "Suppresses postprandial glucagon secretion",
      "Improves overall satiety and glycemic parameters"
    ];
  }
  if (cat.includes("hormonal") || cat.includes("endocrine")) {
    return [
      "Stimulates release of luteinizing hormone and FSH",
      "Regulates pituitary-gonadal axis hormone levels",
      "Used in research for fertility and hormone modulation",
      "Supports endocrine feedback pathway analysis"
    ];
  }
  if (cat.includes("cancer")) {
    return [
      "Induces tumor cell membrane lysis and apoptosis",
      "Inhibits oncogenic kinase phosphorylation pathways",
      "Suppresses tumor angiogenesis and cellular metastasis",
      "Targeted for selective cancer cell binding analysis"
    ];
  }
  if (cat.includes("antimicrobial")) {
    return [
      "Disrupts bacterial cell membrane integrity",
      "Provides broad-spectrum antibacterial activity",
      "Reduces colonization of drug-resistant pathogens",
      "Supports local anti-infection research"
    ];
  }
  if (cat.includes("cosmetic")) {
    return [
      "Relaxes facial muscle contractions to smooth wrinkles",
      "Inhibits neurotransmitter release in neuromuscular junctions",
      "Supports collagen density and dermal elasticity",
      "Reduces the depth of expression lines"
    ];
  }
  if (cat.includes("cardiovascular")) {
    return [
      "Reduces blood pressure by inducing vasodilation",
      "Promotes renal sodium and water excretion",
      "Reduces cardiac preload and workload",
      "Improves blood vessel elasticity and flow"
    ];
  }
  if (cat.includes("pain")) {
    return [
      "Binds to receptors to relieve localized pain",
      "Modulates nervous system pain signaling",
      "Supports recovery from chronic nerve discomfort",
      "Inhibits nociceptor inflammatory pathways"
    ];
  }

  // General Fallback
  return [
    `Researched for cellular binding affinity for ${id}`,
    "Investigated for stability and half-life",
    "Evaluated in in-vitro tissue models",
    "Provides a standardized baseline for chemical evaluations"
  ];
}
