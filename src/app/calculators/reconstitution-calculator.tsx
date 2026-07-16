"use client";

import { useState, useEffect } from "react";
import { Info, HelpCircle, Check, ShieldAlert, Sparkles, Printer, Lock, ChevronDown, CheckCircle2, Table, CalendarDays, AlertTriangle } from "lucide-react";
import { GlassCard } from "@/components/glass-card";
import { Button } from "@/components/ui/button";

export function ReconstitutionCalculator() {
  const [isMounted, setIsMounted] = useState(false);

  // Input parameters state
  const [vialSize, setVialSize] = useState<number>(5); // mg
  const [bacWater, setBacWater] = useState<number>(2); // mL
  const [targetDose, setTargetDose] = useState<number>(250); // mcg
  
  // Syringe settings
  const [syringeSize, setSyringeSize] = useState<number>(100); // 100 units (1.0mL), 50 units (0.5mL), 30 units (0.3mL)
  const [syringeTicks, setSyringeTicks] = useState<number>(1); // 1 unit ticks, 0.5 unit ticks, 2 unit ticks

  // Premium settings
  const [isPremiumEnabled, setIsPremiumEnabled] = useState<boolean>(false);
  const [deadSpaceUl, setDeadSpaceUl] = useState<number>(0); // μL (Micro-liters) of syringe waste
  const [peptideName, setPeptideName] = useState<string>("BPC-157");

  // Potency degradation states
  const [reconstitutedDate, setReconstitutedDate] = useState<string>("");
  const [storageTemp, setStorageTemp] = useState<"cold" | "room">("cold");

  useEffect(() => {
    setIsMounted(true);
    const today = new Date();
    setReconstitutedDate(today.toISOString().split("T")[0]);

    const session = localStorage.getItem("userSession");
    if (session) {
      setIsPremiumEnabled(true);
    }
  }, []);

  const handleSyringeInteraction = (clientY: number, rect: DOMRect) => {
    const clickY = ((clientY - rect.top) / rect.height) * 320; // Scale to SVG viewBox height 320
    const clampedY = Math.min(Math.max(clickY, barrelTopY), barrelBottomY);
    const calculatedUnits = ((barrelBottomY - clampedY) / barrelHeight) * maxSyringeUnits;
    const roundedUnits = Math.round(calculatedUnits * 10) / 10;
    
    if (concentrationMcgMl > 0) {
      const calculatedDose = (roundedUnits / 100) * concentrationMcgMl;
      setTargetDose(Math.max(0, Math.round(calculatedDose)));
    }
  };

  const handleMouseDown = (e: React.MouseEvent<SVGSVGElement>) => {
    e.preventDefault();
    const rect = e.currentTarget.getBoundingClientRect();
    handleSyringeInteraction(e.clientY, rect);
    
    const onMouseMove = (moveEvent: MouseEvent) => {
      handleSyringeInteraction(moveEvent.clientY, rect);
    };
    
    const onMouseUp = () => {
      window.removeEventListener("mousemove", onMouseMove);
      window.removeEventListener("mouseup", onMouseUp);
    };
    
    window.addEventListener("mousemove", onMouseMove);
    window.addEventListener("mouseup", onMouseUp);
  };

  const handleTouchStart = (e: React.TouchEvent<SVGSVGElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    if (e.touches[0]) {
      handleSyringeInteraction(e.touches[0].clientY, rect);
    }
    
    const onTouchMove = (moveEvent: TouchEvent) => {
      if (moveEvent.touches[0]) {
        handleSyringeInteraction(moveEvent.touches[0].clientY, rect);
      }
    };
    
    const onTouchEnd = () => {
      window.removeEventListener("touchmove", onTouchMove);
      window.removeEventListener("touchend", onTouchEnd);
    };
    
    window.addEventListener("touchmove", onTouchMove);
    window.addEventListener("touchend", onTouchEnd);
  };

  // Math calculations
  const concentrationMgMl = vialSize / bacWater;
  const concentrationMcgMl = concentrationMgMl * 1000;
  
  const doseVolumeMl = targetDose / concentrationMcgMl;
  const targetUnits = doseVolumeMl * 100;
  
  // Dead space volume in mL: 1 μL = 0.001 mL
  const deadSpaceMl = (deadSpaceUl || 0) / 1000;
  
  // Total portions adjusting for dead-space fluid waste per draw
  const doseVolumeWithWasteMl = doseVolumeMl + deadSpaceMl;
  const totalDoses = doseVolumeWithWasteMl > 0 ? bacWater / doseVolumeWithWasteMl : 0;

  // Stability Potency Decay Math
  const getPotencyMetrics = () => {
    if (!reconstitutedDate) return { potency: 100, status: "Optimal", color: "text-emerald-400", daysElapsed: 0 };
    
    const diffTime = Math.abs(new Date().getTime() - new Date(reconstitutedDate).getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    let potency = 100;
    
    if (storageTemp === "cold") {
      // Refrigerated: loses approx 5% potency per 30 days
      potency = Math.max(100 - (diffDays * (5 / 30)), 0);
    } else {
      // Room temp: loses approx 15% potency per 7 days
      potency = Math.max(100 - (diffDays * (15 / 7)), 0);
    }

    let status = "Optimal Potency";
    let color = "text-emerald-400";

    if (potency < 80) {
      status = "Expired / Ineffective";
      color = "text-red-400";
    } else if (potency < 92) {
      status = "Caution: Potency Degradation";
      color = "text-amber-400";
    }

    return {
      potency: Math.round(potency * 10) / 10,
      status,
      color,
      daysElapsed: diffDays,
    };
  };

  const potencyMetrics = getPotencyMetrics();

  // Dilution matrix columns
  const matrixWaters = [1.0, 1.5, 2.0, 2.5, 3.0];
  const matrixDoses = [100, 250, 500, 750, 1000];

  // Syringe presets
  const syringePresets = [
    { label: "0.3 mL (30 units)", value: 30 },
    { label: "0.5 mL (50 units)", value: 50 },
    { label: "1.0 mL (100 units)", value: 100 },
  ];

  const tickPresets = [
    { label: "1 Unit", value: 1 },
    { label: "0.5 Unit", value: 0.5 },
    { label: "2 Units", value: 2 },
  ];

  // SVG Syringe drawing limits
  const maxSyringeUnits = syringeSize;
  const barrelBottomY = 270;
  const barrelTopY = 50;
  const barrelHeight = barrelBottomY - barrelTopY;

  const fillPercentage = Math.min(Math.max(targetUnits / maxSyringeUnits, 0), 1);
  const liquidTopY = barrelBottomY - fillPercentage * barrelHeight;

  const tickMarks: number[] = [];
  const tickStep = syringeTicks;
  
  for (let i = 0; i <= maxSyringeUnits; i += tickStep) {
    tickMarks.push(i);
  }

  const isOutOfRange = targetUnits > maxSyringeUnits;
  const isTooSmall = targetUnits > 0 && targetUnits < 1;

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="relative">
      {/* 
        ==================== PRINT ONLY STYLES & LAYOUT ====================
      */}
      <div className="hidden print:block bg-white text-black p-8 max-w-4xl mx-auto space-y-6 text-sm">
        <div className="border-b-4 border-slate-800 pb-4 flex justify-between items-end">
          <div>
            <h1 className="text-3xl font-extrabold tracking-tight uppercase">PeptideHub Lab Report</h1>
            <p className="text-xs text-slate-500 font-mono mt-1">RECONSTITUTION FORMULATION SHEET</p>
          </div>
          <div className="text-right text-xs font-mono text-slate-600">
            <p>Generated: {isMounted ? new Date().toLocaleDateString() : ""}</p>
            <p>Subject: In Vitro Analysis</p>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-6 pt-4">
          <div className="space-y-1">
            <p className="text-slate-500 font-bold uppercase text-[10px]">Compound Identifier</p>
            <p className="text-base font-bold text-slate-800">{peptideName}</p>
          </div>
          <div className="space-y-1">
            <p className="text-slate-500 font-bold uppercase text-[10px]">Syringe Configuration</p>
            <p className="text-base font-bold text-slate-800">{syringeSize} Units ({syringeSize/100} mL)</p>
          </div>
          <div className="space-y-1">
            <p className="text-slate-500 font-bold uppercase text-[10px]">Potency Estimate</p>
            <p className="text-base font-bold text-slate-800">{potencyMetrics.potency}% ({potencyMetrics.status})</p>
          </div>
        </div>

        <div className="border border-slate-200 rounded-lg overflow-hidden mt-6">
          <table className="w-full border-collapse">
            <thead>
              <tr className="bg-slate-100 text-left border-b border-slate-200 font-bold text-xs uppercase text-slate-700">
                <th className="p-3">Parameter Name</th>
                <th className="p-3">Input Target Value</th>
                <th className="p-3">Formulated Output Result</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              <tr>
                <td className="p-3 font-semibold text-slate-700">Vial Active Quantity</td>
                <td className="p-3 font-mono">{vialSize} mg</td>
                <td className="p-3 font-semibold text-slate-800" rowSpan={2}>
                  Concentration: {concentrationMgMl.toFixed(2)} mg/mL <br />
                  <span className="text-xs font-normal text-slate-500">({concentrationMcgMl.toLocaleString()} mcg/mL)</span>
                </td>
              </tr>
              <tr>
                <td className="p-3 font-semibold text-slate-700">Bacteriostatic Water (BAC)</td>
                <td className="p-3 font-mono">{bacWater} mL</td>
              </tr>
              <tr>
                <td className="p-3 font-semibold text-slate-700">Desired Single Dosage</td>
                <td className="p-3 font-mono">{targetDose} mcg</td>
                <td className="p-3 font-semibold text-cyan-600 font-mono text-base">
                  Draw Target: {targetUnits.toFixed(1)} Units <br />
                  <span className="text-xs font-normal text-slate-500">({doseVolumeMl.toFixed(3)} mL)</span>
                </td>
              </tr>
              <tr>
                <td className="p-3 font-semibold text-slate-700">Needle Dead Space Waste</td>
                <td className="p-3 font-mono">{deadSpaceUl} μL</td>
                <td className="p-3 font-semibold text-slate-800">
                  Est. Available Doses: {Math.floor(totalDoses)} portions <br />
                  <span className="text-xs font-normal text-slate-500">(adjusted for {deadSpaceUl}μL waste/draw)</span>
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <div className="pt-8 border-t border-slate-200 mt-12 grid grid-cols-2 gap-8 text-xs font-mono text-slate-500">
          <div className="border-t border-dashed border-slate-400 pt-3">
            <p>Lead Researcher Signature</p>
            <p className="mt-8">Date: __________________</p>
          </div>
          <div className="border-t border-dashed border-slate-400 pt-3">
            <p>Verification / Quality Sign-off</p>
            <p className="mt-8">Signature: _______________</p>
          </div>
        </div>

        <p className="text-[10px] text-center text-slate-400 pt-16 font-mono">
          PeptideHub Precision Calculator Lab Sheet — Educational In Vitro Models Only.
        </p>
      </div>

      {/* 
        ==================== INTERACTIVE WEB SCREEN LAYOUT ====================
      */}
      <div className="grid gap-6 lg:grid-cols-12 print:hidden">
        {/* Parameters Panel (Left) */}
        <div className="lg:col-span-7 space-y-6">
          <GlassCard className="p-6">
            <div className="mb-6 flex items-center justify-between">
              <h2 className="text-xl font-bold tracking-tight text-foreground flex items-center gap-2">
                <Sparkles className="h-5 w-5 text-cyan-400" />
                Reconstitution Parameters
              </h2>
              {/* Premium toggle badge */}
              <button
                onClick={() => setIsPremiumEnabled(!isPremiumEnabled)}
                className={`flex items-center gap-1 text-[10px] uppercase tracking-wider font-semibold border rounded-full px-2.5 py-0.5 cursor-pointer transition-all ${
                  isPremiumEnabled
                    ? "bg-cyan-500/20 border-cyan-500/40 text-cyan-400"
                    : "bg-white/[0.02] border-white/[0.08] text-muted-foreground hover:bg-white/[0.06]"
                }`}
              >
                {isPremiumEnabled ? (
                  <>
                    <CheckCircle2 className="h-3 w-3 text-cyan-400" /> Premium Active
                  </>
                ) : (
                  <>
                    <Lock className="h-3 w-3" /> Unlock Premium
                  </>
                )}
              </button>
            </div>

            <div className="space-y-6">
              {/* Vial size parameter */}
              <div className="space-y-2">
                <div className="flex justify-between items-center">
                  <label className="text-sm font-semibold text-foreground/80 flex items-center gap-1.5">
                    Vial Quantity (mg)
                    <span className="text-[10px] text-muted-foreground font-mono">(peptide weight)</span>
                  </label>
                  <span className="text-xs font-mono text-cyan-400 font-semibold">{vialSize} mg</span>
                </div>
                <div className="flex gap-2">
                  <input
                    type="number"
                    value={vialSize || ""}
                    onChange={(e) => setVialSize(Math.max(parseFloat(e.target.value) || 0, 0))}
                    placeholder="e.g. 5"
                    className="w-full bg-white/[0.03] border border-white/[0.08] focus:border-cyan-500/50 rounded-lg px-3 py-2 text-sm text-foreground focus:outline-none focus:ring-1 focus:ring-cyan-500/30"
                  />
                </div>
                <div className="flex flex-wrap gap-1.5 mt-2">
                  {[2, 5, 10, 15].map((val) => (
                    <button
                      key={val}
                      onClick={() => setVialSize(val)}
                      className={`px-2.5 py-1 text-xs rounded font-medium transition-colors cursor-pointer ${
                        vialSize === val
                          ? "bg-cyan-500/20 text-cyan-400 border border-cyan-500/30"
                          : "bg-white/[0.02] text-muted-foreground border border-white/[0.05] hover:bg-white/[0.05]"
                      }`}
                    >
                      {val} mg
                    </button>
                  ))}
                </div>
              </div>

              {/* BAC water parameter */}
              <div className="space-y-2">
                <div className="flex justify-between items-center">
                  <label className="text-sm font-semibold text-foreground/80 flex items-center gap-1.5">
                    Bacteriostatic Water (mL)
                    <span className="text-[10px] text-muted-foreground font-mono">(reconstitution volume)</span>
                  </label>
                  <span className="text-xs font-mono text-cyan-400 font-semibold">{bacWater} mL</span>
                </div>
                <input
                  type="number"
                  value={bacWater || ""}
                  onChange={(e) => setBacWater(Math.max(parseFloat(e.target.value) || 0, 0.01))}
                  placeholder="e.g. 2"
                  step="0.1"
                  className="w-full bg-white/[0.03] border border-white/[0.08] focus:border-cyan-500/50 rounded-lg px-3 py-2 text-sm text-foreground focus:outline-none"
                />
                <div className="flex flex-wrap gap-1.5 mt-2">
                  {[1, 2, 2.5, 3].map((val) => (
                    <button
                      key={val}
                      onClick={() => setBacWater(val)}
                      className={`px-2.5 py-1 text-xs rounded font-medium transition-colors cursor-pointer ${
                        bacWater === val
                          ? "bg-cyan-500/20 text-cyan-400 border border-cyan-500/30"
                          : "bg-white/[0.02] text-muted-foreground border border-white/[0.05] hover:bg-white/[0.05]"
                      }`}
                    >
                      {val} mL
                    </button>
                  ))}
                </div>
              </div>

              {/* Target Dose parameter */}
              <div className="space-y-2">
                <div className="flex justify-between items-center">
                  <label className="text-sm font-semibold text-foreground/80 flex items-center gap-1.5">
                    Desired Target Dosage (mcg)
                    <span className="text-[10px] text-muted-foreground font-mono">(draw dose)</span>
                  </label>
                  <span className="text-xs font-mono text-cyan-400 font-semibold">{targetDose} mcg</span>
                </div>
                <input
                  type="number"
                  value={targetDose || ""}
                  onChange={(e) => setTargetDose(Math.max(parseFloat(e.target.value) || 0, 0))}
                  placeholder="e.g. 250"
                  className="w-full bg-white/[0.03] border border-white/[0.08] focus:border-cyan-500/50 rounded-lg px-3 py-2 text-sm text-foreground focus:outline-none"
                />
                <div className="flex flex-wrap gap-1.5 mt-2">
                  {[100, 250, 500, 1000].map((val) => (
                    <button
                      key={val}
                      onClick={() => setTargetDose(val)}
                      className={`px-2.5 py-1 text-xs rounded font-medium transition-colors cursor-pointer ${
                        targetDose === val
                          ? "bg-cyan-500/20 text-cyan-400 border border-cyan-500/30"
                          : "bg-white/[0.02] text-muted-foreground border border-white/[0.05] hover:bg-white/[0.05]"
                      }`}
                    >
                      {val} mcg
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4 pt-4 border-t border-white/[0.06]">
                {/* Syringe Volume */}
                <div className="space-y-2">
                  <label className="text-xs font-semibold text-foreground/70 uppercase tracking-wider">Syringe Volume</label>
                  <select
                    value={syringeSize}
                    onChange={(e) => setSyringeSize(parseInt(e.target.value))}
                    className="w-full bg-white/[0.03] border border-white/[0.08] focus:border-cyan-500/50 rounded-lg px-2.5 py-2 text-xs text-foreground focus:outline-none cursor-pointer"
                  >
                    {syringePresets.map((p) => (
                      <option key={p.value} value={p.value} className="bg-slate-900">{p.label}</option>
                    ))}
                  </select>
                </div>

                {/* Syringe Ticks */}
                <div className="space-y-2">
                  <label className="text-xs font-semibold text-foreground/70 uppercase tracking-wider">Tick Intervals</label>
                  <select
                    value={syringeTicks}
                    onChange={(e) => setSyringeTicks(parseFloat(e.target.value))}
                    className="w-full bg-white/[0.03] border border-white/[0.08] focus:border-cyan-500/50 rounded-lg px-2.5 py-2 text-xs text-foreground focus:outline-none cursor-pointer"
                  >
                    {tickPresets.map((p) => (
                      <option key={p.value} value={p.value} className="bg-slate-900">{p.label}</option>
                    ))}
                  </select>
                </div>
              </div>

              {/* 
                ==================== PREMIUM SETTINGS PANEL ====================
              */}
              {isPremiumEnabled && (
                <GlassCard className="p-4 border-cyan-500/20 bg-cyan-500/[0.01] space-y-4">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-cyan-400 flex items-center gap-1.5">
                    <Sparkles className="h-3.5 w-3.5" />
                    Advanced Premium Parameters
                  </h3>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <div className="flex justify-between text-[10px]">
                        <span className="text-muted-foreground flex items-center gap-1">
                          Needle Dead Space
                        </span>
                        <span className="font-semibold text-foreground">{deadSpaceUl} μL</span>
                      </div>
                      <input
                        type="number"
                        value={deadSpaceUl || ""}
                        onChange={(e) => setDeadSpaceUl(Math.max(parseFloat(e.target.value) || 0, 0))}
                        className="w-full bg-white/[0.02] border border-white/[0.08] rounded px-2.5 py-1.5 text-xs text-foreground focus:outline-none"
                        placeholder="e.g. 10"
                      />
                    </div>

                    <div className="space-y-1">
                      <div className="flex justify-between text-[10px]">
                        <span className="text-muted-foreground">Peptide Label</span>
                        <span className="font-semibold text-foreground">{peptideName}</span>
                      </div>
                      <input
                        type="text"
                        value={peptideName}
                        onChange={(e) => setPeptideName(e.target.value)}
                        className="w-full bg-white/[0.02] border border-white/[0.08] rounded px-2.5 py-1.5 text-xs text-foreground focus:outline-none"
                        placeholder="BPC-157"
                      />
                    </div>
                  </div>
                </GlassCard>
              )}
            </div>
          </GlassCard>

          {/* Mathematical Output Summaries */}
          <div className="grid grid-cols-2 gap-4">
            <GlassCard className="p-4 flex flex-col justify-between" glow neon>
              <span className="text-xs text-muted-foreground font-medium">Reconstituted Concentration</span>
              <div className="mt-2.5">
                <span className="text-2xl font-bold tracking-tight text-foreground">
                  {isNaN(concentrationMgMl) || !isFinite(concentrationMgMl) ? "0" : concentrationMgMl.toFixed(2)}
                </span>
                <span className="text-xs text-muted-foreground ml-1">mg/mL</span>
              </div>
              <div className="text-[10px] text-cyan-400 font-mono mt-1">
                ({isNaN(concentrationMcgMl) || !isFinite(concentrationMcgMl) ? "0" : concentrationMcgMl.toLocaleString()} mcg/mL)
              </div>
            </GlassCard>

            <GlassCard className="p-4 flex flex-col justify-between" glow neon>
              <span className="text-xs text-muted-foreground font-medium">Total Doses Per Vial</span>
              <div className="mt-2.5">
                <span className="text-2xl font-bold tracking-tight text-foreground">
                  {isNaN(totalDoses) || !isFinite(totalDoses) ? "0" : Math.floor(totalDoses)}
                </span>
                <span className="text-xs text-muted-foreground ml-1">portions</span>
              </div>
              <div className="text-[10px] text-muted-foreground mt-1">
                {deadSpaceUl > 0 ? `adjusted for ${deadSpaceUl}μL waste` : `at ${targetDose} mcg per dose`}
              </div>
            </GlassCard>
          </div>

          {/* 
            ==================== PREMIUM DILUTION GRID MATRIX ====================
          */}
          {isPremiumEnabled && (
            <GlassCard className="p-6 space-y-4">
              <h3 className="text-sm font-semibold text-foreground flex items-center gap-1.5">
                <Table className="h-4.5 w-4.5 text-cyan-400" />
                Dilution Target Grid (Draw Units)
              </h3>
              <p className="text-xs text-muted-foreground">
                Overview mapping of required drawing units across different dilution volumes (mL of BAC water) for a {vialSize}mg vial.
              </p>

              <div className="overflow-x-auto rounded-lg border border-white/[0.06] bg-white/[0.005]">
                <table className="w-full text-left text-[10px]">
                  <thead>
                    <tr className="border-b border-white/[0.08] bg-white/[0.03] text-muted-foreground font-semibold uppercase tracking-wider">
                      <th className="p-2.5">Dose / Water</th>
                      {matrixWaters.map((w) => (
                        <th key={w} className="p-2.5 font-mono">{w.toFixed(1)} mL</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/[0.04]">
                    {matrixDoses.map((dose) => (
                      <tr key={dose} className="hover:bg-white/[0.01]">
                        <td className="p-2.5 font-semibold text-foreground">{dose} mcg</td>
                        {matrixWaters.map((water) => {
                          const conc = (vialSize * 1000) / water;
                          const drawUnitsVal = (dose / conc) * 100;
                          return (
                            <td key={water} className="p-2.5 font-mono text-cyan-400 font-semibold">
                              {drawUnitsVal > 100 ? (
                                <span className="text-red-400" title="Exceeds syringe limit">N/A</span>
                              ) : (
                                `${drawUnitsVal.toFixed(1)} U`
                              )}
                            </td>
                          );
                        })}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </GlassCard>
          )}
        </div>

        {/* SVG Syringe Visualization Panel (Right) */}
        <div className="lg:col-span-5 flex flex-col gap-6">
          <GlassCard className="p-6 flex-1 flex flex-col items-center justify-between min-h-[450px]">
            <div className="w-full text-center mb-4">
              <h3 className="text-base font-bold tracking-tight text-foreground">Syringe Draw Recommendation</h3>
              <p className="text-xs text-muted-foreground mt-0.5">Visual mapping on a {syringeSize}-unit insulin syringe</p>
            </div>

            {/* SVG Syringe Container */}
            <div className="relative w-full flex justify-center items-center h-[320px]">
              <svg
                width="150"
                height="320"
                viewBox="0 0 150 320"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                className="select-none cursor-ns-resize"
                onMouseDown={handleMouseDown}
                onTouchStart={handleTouchStart}
              >
                {/* Syringe Cap/Tip */}
                <rect x="71" y="10" width="8" height="15" fill="#475569" rx="1" />
                <path d="M60 25 H90 L85 40 H65 Z" fill="#64748B" />

                {/* Syringe Plunger Rod */}
                <rect
                  x="71"
                  y={liquidTopY}
                  width="8"
                  height={Math.max(275 - liquidTopY, 0)}
                  fill="url(#plungerShaftGrad)"
                />
                <ellipse cx="75" cy="278" rx="20" ry="4" fill="#334155" />

                {/* Liquid Content in Barrel */}
                <rect
                  x="55"
                  y={liquidTopY}
                  width="40"
                  height={Math.max(barrelBottomY - liquidTopY, 0)}
                  fill="url(#liquidGrad)"
                  opacity="0.75"
                />

                {/* Floating Bubbles */}
                {Array.from({ length: 8 }).map((_, i) => {
                  const bubbleX = 58 + (i * 37) % 32;
                  const bubbleY = liquidTopY + 15 + (i * 47) % Math.max(barrelBottomY - liquidTopY - 20, 1);
                  const bubbleRadius = 1 + (i % 2);
                  if (barrelBottomY - liquidTopY < 20) return null;
                  return (
                    <circle
                      key={i}
                      cx={bubbleX}
                      cy={bubbleY}
                      r={bubbleRadius}
                      fill="#ffffff"
                      opacity="0.3"
                      className="animate-particle-drift"
                      style={{ animationDelay: `${i * 0.4}s` }}
                    />
                  );
                })}

                {/* Plunger Black Rubber Seal */}
                <rect
                  x="54"
                  y={liquidTopY - 2}
                  width="42"
                  height="6"
                  fill="#0F172A"
                  rx="1"
                />
                <path
                  d={`M 54 ${liquidTopY - 2} L 75 ${liquidTopY - 6} L 96 ${liquidTopY - 2} Z`}
                  fill="#1E293B"
                />

                {/* Syringe Outer Barrel */}
                <rect
                  x="53"
                  y="40"
                  width="44"
                  height="235"
                  stroke="#94A3B8"
                  strokeWidth="2.5"
                  fill="transparent"
                />
                <path d="M35 270 H115 V275 C115 278 112 280 105 280 H45 C38 280 35 278 35 275 Z" fill="#64748B" opacity="0.4" />

                {/* Tick Marks & Labels */}
                {tickMarks.map((tick) => {
                  const tickY = barrelBottomY - (tick / maxSyringeUnits) * barrelHeight;
                  const isMajor = tick % (syringeSize === 100 ? 10 : 5) === 0;

                  return (
                    <g key={tick}>
                      <line
                        x1="53"
                        y1={tickY}
                        x2={isMajor ? "65" : "60"}
                        y2={tickY}
                        stroke={isMajor ? "#F1F5F9" : "#94A3B8"}
                        strokeWidth={isMajor ? "1.5" : "1"}
                      />
                      {isMajor && tick > 0 && (
                        <text
                          x="46"
                          y={tickY + 3.5}
                          fill="#94A3B8"
                          fontSize="8.5"
                          fontWeight="bold"
                          fontFamily="monospace"
                          textAnchor="end"
                        >
                          {tick}
                        </text>
                      )}
                    </g>
                  );
                })}

                {/* Dynamic Highlighter Marker */}
                {!isOutOfRange && targetUnits > 0 && (
                  <g>
                    <line
                      x1="51"
                      y1={liquidTopY}
                      x2="99"
                      y2={liquidTopY}
                      stroke="#22D3EE"
                      strokeWidth="2"
                      strokeDasharray="2 1"
                      className="animate-pulse"
                    />
                    <path
                      d={`M 103 ${liquidTopY} L 109 ${liquidTopY - 4} L 109 ${liquidTopY + 4} Z`}
                      fill="#22D3EE"
                    />
                  </g>
                )}

                <defs>
                  <linearGradient id="liquidGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                    <stop offset="0%" stopColor="#0891B2" />
                    <stop offset="50%" stopColor="#22D3EE" />
                    <stop offset="100%" stopColor="#0E7490" />
                  </linearGradient>
                  <linearGradient id="plungerShaftGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                    <stop offset="0%" stopColor="#475569" />
                    <stop offset="50%" stopColor="#cbd5e1" />
                    <stop offset="100%" stopColor="#334155" />
                  </linearGradient>
                </defs>
              </svg>

              {/* Float Highlight Badge */}
              {!isOutOfRange && targetUnits > 0 && (
                <div
                  className="absolute right-0 border border-cyan-500/30 bg-slate-950/80 rounded px-2 py-1 text-[10px] font-semibold text-cyan-400 font-mono shadow-lg transition-all"
                  style={{
                    top: `${Math.min(Math.max((liquidTopY / 320) * 100, 10), 80)}%`,
                    transform: "translateY(-50%)",
                  }}
                >
                  Draw to: {targetUnits.toFixed(1)} Units
                </div>
              )}
            </div>

            {/* Draw recommendations panel */}
            <div className="w-full mt-4 pt-4 border-t border-white/[0.06] space-y-3">
              {isOutOfRange ? (
                <div className="flex gap-2.5 items-start p-3 rounded-lg border border-red-500/20 bg-red-500/5 text-red-400">
                  <ShieldAlert className="h-4 w-4 shrink-0 mt-0.5" />
                  <div className="text-xs">
                    <h4 className="font-semibold">Dose Exceeds Syringe Capacity</h4>
                    <p className="mt-0.5 opacity-80">
                      The requested dose requires {targetUnits.toFixed(1)} units, but this syringe only holds {syringeSize} units. Reconstitute with less water or use a larger syringe.
                    </p>
                  </div>
                </div>
              ) : isTooSmall ? (
                <div className="flex gap-2.5 items-start p-3 rounded-lg border border-amber-500/20 bg-amber-500/5 text-amber-400">
                  <Info className="h-4 w-4 shrink-0 mt-0.5" />
                  <div className="text-xs">
                    <h4 className="font-semibold">Micro-dose Detection</h4>
                    <p className="mt-0.5 opacity-80">
                      The draw amount is extremely small ({targetUnits.toFixed(2)} units). Draw accuracy may be improved by increasing the reconstitution water volume to 3mL.
                    </p>
                  </div>
                </div>
              ) : (
                <div className="flex items-center justify-between p-3 rounded-lg bg-cyan-500/5 border border-cyan-500/10">
                  <div className="flex items-center gap-2">
                    <div className="h-2 w-2 rounded-full bg-cyan-400" />
                    <span className="text-xs text-muted-foreground font-medium">Draw Target:</span>
                  </div>
                  <span className="text-sm font-bold text-cyan-400 font-mono">
                    {targetUnits.toFixed(1)} Units
                    <span className="text-[10px] text-muted-foreground font-normal ml-1">
                      ({doseVolumeMl.toFixed(3)} mL)
                    </span>
                  </span>
                </div>
              )}

              {/* Print Lab Report Action */}
              <Button
                onClick={handlePrint}
                variant="outline"
                size="sm"
                className="w-full flex items-center justify-center gap-1.5 text-xs border-white/[0.08] bg-white/[0.03] cursor-pointer"
              >
                <Printer className="h-4 w-4" />
                Print/Download Lab PDF Report
              </Button>
            </div>
          </GlassCard>

          {/* 
            ==================== PREMIUM POTENCY DEGRADATION TRACKER ====================
          */}
          {isPremiumEnabled && (
            <GlassCard className="p-4 border-cyan-500/10 space-y-4">
              <h3 className="text-xs font-bold uppercase tracking-wider text-cyan-400 flex items-center gap-1.5">
                <CalendarDays className="h-4 w-4" />
                Potency Degradation Tracker
              </h3>

              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1.5">
                    <label className="text-[9px] text-muted-foreground uppercase font-semibold">Reconstitution Date</label>
                    <input
                      type="date"
                      value={reconstitutedDate}
                      onChange={(e) => setReconstitutedDate(e.target.value)}
                      className="w-full bg-white/[0.02] border border-white/[0.08] rounded-lg p-2 text-[10px] text-foreground focus:outline-none focus:ring-1 focus:ring-cyan-500/30"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-[9px] text-muted-foreground uppercase font-semibold">Storage Temp</label>
                    <select
                      value={storageTemp}
                      onChange={(e) => setStorageTemp(e.target.value as "cold" | "room")}
                      className="w-full bg-white/[0.02] border border-white/[0.08] rounded-lg p-2 text-[10px] text-foreground focus:outline-none cursor-pointer"
                    >
                      <option value="cold" className="bg-slate-900">Refrigerated (2-8°C)</option>
                      <option value="room" className="bg-slate-900">Room Temp (25°C)</option>
                    </select>
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row items-center gap-4 pt-3 border-t border-white/[0.04]">
                  {/* Circular Dial Gauge */}
                  <div className="relative h-20 w-20 shrink-0">
                    <svg width="80" height="80" viewBox="0 0 80 80" className="select-none">
                      <circle
                        cx="40"
                        cy="40"
                        r="32"
                        stroke="rgba(255,255,255,0.04)"
                        strokeWidth="5"
                        fill="transparent"
                      />
                      <circle
                        cx="40"
                        cy="40"
                        r="32"
                        stroke="url(#potencyGrad)"
                        strokeWidth="5.5"
                        fill="transparent"
                        strokeDasharray="201.06"
                        strokeDashoffset={201.06 - (201.06 * potencyMetrics.potency) / 100}
                        strokeLinecap="round"
                        transform="rotate(-90 40 40)"
                        className="transition-all duration-500 ease-out"
                      />
                      <defs>
                        <linearGradient id="potencyGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                          {potencyMetrics.potency > 92 ? (
                            <>
                              <stop offset="0%" stopColor="#10B981" />
                              <stop offset="100%" stopColor="#059669" />
                            </>
                          ) : potencyMetrics.potency > 80 ? (
                            <>
                              <stop offset="0%" stopColor="#F59E0B" />
                              <stop offset="100%" stopColor="#D97706" />
                            </>
                          ) : (
                            <>
                              <stop offset="0%" stopColor="#EF4444" />
                              <stop offset="100%" stopColor="#DC2626" />
                            </>
                          )}
                        </linearGradient>
                      </defs>
                    </svg>
                    <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                      <span className={`text-[13px] font-extrabold font-mono tracking-tight leading-none ${potencyMetrics.color}`}>
                        {potencyMetrics.potency}%
                      </span>
                      <span className="text-[6.5px] text-muted-foreground font-semibold tracking-wider uppercase mt-0.5">
                        Potency
                      </span>
                    </div>
                  </div>

                  <div className="flex-1 space-y-1">
                    <div className="flex items-center gap-1.5">
                      <span className={`h-2 w-2 rounded-full ${
                        potencyMetrics.potency > 92 
                          ? "bg-emerald-500" 
                          : potencyMetrics.potency > 80 
                          ? "bg-amber-500" 
                          : "bg-red-500"
                      } animate-pulse`} />
                      <h4 className="text-xs font-bold text-foreground leading-none">{potencyMetrics.status}</h4>
                    </div>
                    <p className="text-[10px] leading-relaxed text-muted-foreground">
                      {potencyMetrics.daysElapsed > 0 ? `Mixed ${potencyMetrics.daysElapsed} days ago. ` : "Freshly mixed. "} 
                      Reconstituted peptides degrade gradually in solution. Optimum stability is achieved under refrigeration (2-8°C).
                    </p>
                  </div>
                </div>
              </div>
            </GlassCard>
          )}
        </div>
      </div>
    </div>
  );
}
