"use client";

import { useSearchParams } from "next/navigation";
import { Beaker, ArrowLeftRight, FlaskRound, ArrowRight, ArrowLeft, Sparkles } from "lucide-react";
import Link from "next/link";
import { motion } from "framer-motion";
import { PageHeader } from "@/components/page-header";
import { GlassCard } from "@/components/glass-card";
import { ReconstitutionCalculator } from "./reconstitution-calculator";
import { UnitConverter } from "./unit-converter";
import { VialCalculator } from "./vial-calculator";
import { BlendCalculator } from "./blend-calculator";

const calculatorsList = [
  {
    id: "reconstitution",
    icon: Beaker,
    title: "Reconstitution Calculator",
    description: "Calculate the correct concentration after mixing a peptide with bacteriostatic water. Get precise mg/mL and mcg/mL results with syringe unit conversions.",
    gradient: "from-cyan-500 to-teal-500",
    badge: "Most Used",
  },
  {
    id: "unit-converter",
    icon: ArrowLeftRight,
    title: "Unit Converter",
    description: "Convert between mg, mcg, mL, and insulin syringe units. Universal conversion tool for research calculations.",
    gradient: "from-violet-500 to-purple-500",
    badge: "Essential",
  },
  {
    id: "vial-calculator",
    icon: FlaskRound,
    title: "Vial Calculator",
    description: "Plan your research with precise dose calculations. Enter peptide amount, mixed volume, and desired dose to get total available portions.",
    gradient: "from-amber-500 to-orange-500",
    badge: "New",
  },
  {
    id: "blend-calculator",
    icon: Sparkles,
    title: "Syringe Blend Calculator",
    description: "Calculate cumulative syringe draw targets when drawing two separate reconstituted peptides into a single syringe. Features dual-color draw visualizers.",
    gradient: "from-blue-500 to-indigo-500",
    badge: "Premium Only",
  },
];

// Animation variants
const containerVariants = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: {
      staggerChildren: 0.05,
    },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 15 },
  show: { opacity: 1, y: 0, transition: { duration: 0.35, ease: "easeOut" as const } },
};

export function CalculatorsContent() {
  const searchParams = useSearchParams();
  
  // Directly read activeTab from URL search parameters (hydration-safe)
  const tabParam = searchParams.get("tab");
  const activeTab = tabParam && ["reconstitution", "unit-converter", "vial-calculator", "blend-calculator"].includes(tabParam) 
    ? tabParam 
    : null;

  return (
    <div className="space-y-6">
      {/* Header and Back navigation */}
      {activeTab ? (
        <div className="flex items-center gap-3">
          <Link
            href="/calculators"
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-white/[0.08] bg-white/[0.03] text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
          >
            <ArrowLeft className="h-4 w-4" />
          </Link>
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-foreground">
              {calculatorsList.find((c) => c.id === activeTab)?.title}
            </h1>
            <p className="text-xs text-muted-foreground mt-0.5">
              Peptide Hub Research Calculators Suite
            </p>
          </div>
        </div>
      ) : (
        <PageHeader
          title="Research Calculators"
          description="Precision tools for peptide research calculations"
        />
      )}

      {/* Main Content Area */}
      {activeTab === "reconstitution" && <ReconstitutionCalculator />}

      {activeTab === "unit-converter" && <UnitConverter />}

      {activeTab === "vial-calculator" && <VialCalculator />}

      {activeTab === "blend-calculator" && <BlendCalculator />}

      {/* Hub Cards (when no active tab is open) */}
      {!activeTab && (
        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="show"
          className="grid gap-6 sm:grid-cols-2 lg:grid-cols-2"
        >
          {calculatorsList.map((calc) => (
            <motion.div key={calc.id} variants={itemVariants} className="h-full">
              <Link
                href={`/calculators?tab=${calc.id}`}
                className="text-left cursor-pointer group focus:outline-none block h-full"
              >
                <GlassCard hover className="flex h-full flex-col p-6 relative overflow-hidden">
                  {/* Hover visual glare */}
                  <div className="absolute inset-0 bg-gradient-to-tr from-cyan-500/0 via-white/[0.015] to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none rounded-xl" />

                  <div className="mb-4 flex items-center justify-between">
                    <div className={`inline-flex rounded-xl bg-gradient-to-r ${calc.gradient} p-3 shadow-md`}>
                      <calc.icon className="h-6 w-6 text-white" />
                    </div>
                    <span className="rounded-full border border-white/[0.1] bg-white/[0.05] px-2.5 py-0.5 text-[10px] font-semibold text-muted-foreground">
                      {calc.badge}
                    </span>
                  </div>
                  <h3 className="mb-2 text-lg font-bold tracking-tight group-hover:text-cyan-400 transition-colors">
                    {calc.title}
                  </h3>
                  <p className="flex-1 text-xs leading-relaxed text-muted-foreground line-clamp-3">
                    {calc.description}
                  </p>
                  <div className="mt-5 flex items-center text-xs font-semibold text-cyan-400 group-hover:underline">
                    Open Calculator <ArrowRight className="ml-1.5 h-4 w-4 group-hover:translate-x-0.5 transition-transform" />
                  </div>
                </GlassCard>
              </Link>
            </motion.div>
          ))}
        </motion.div>
      )}

      {/* Disclaimer (always show at the bottom of the page) */}
      <GlassCard className="p-6">
        <h3 className="font-semibold text-sm">Educational Calculator Disclaimer</h3>
        <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
          These calculators are provided as educational research models only. All dosage metrics, syringe visualizations, and unit conversions represent mathematical models for in vitro analysis. Always verify measurements and calculations independently. This platform does not supply medical guidelines.
        </p>
      </GlassCard>
    </div>
  );
}
