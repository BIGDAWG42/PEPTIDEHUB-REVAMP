"use client";

import { useState } from "react";
import { Info, HelpCircle, Check, ShieldAlert, Sparkles, Plus, ArrowRight } from "lucide-react";
import { GlassCard } from "@/components/glass-card";
import { Button } from "@/components/ui/button";

export function BlendCalculator() {
  // Peptide A
  const [nameA, setNameA] = useState("BPC-157");
  const [vialA, setVialA] = useState<number>(5);
  const [waterA, setWaterA] = useState<number>(2);
  const [doseA, setDoseA] = useState<number>(250);

  // Peptide B
  const [nameB, setNameB] = useState("TB-500");
  const [vialB, setVialB] = useState<number>(10);
  const [waterB, setWaterB] = useState<number>(2);
  const [doseB, setDoseB] = useState<number>(500);

  // Syringe size
  const [syringeSize, setSyringeSize] = useState<number>(100);

  // Math A
  const concA = (vialA * 1000) / waterA;
  const volMlA = doseA / concA;
  const unitsA = volMlA * 100;

  // Math B
  const concB = (vialB * 1000) / waterB;
  const volMlB = doseB / concB;
  const unitsB = volMlB * 100;

  const totalUnits = unitsA + unitsB;
  const totalVolumeMl = volMlA + volMlB;

  // SVG Syringe coordinates mapping
  const maxSyringeUnits = syringeSize;
  const barrelBottomY = 270;
  const barrelTopY = 50;
  const barrelHeight = barrelBottomY - barrelTopY;

  // Fill heights
  const fillPctA = Math.min(Math.max(unitsA / maxSyringeUnits, 0), 1);
  const liquidTopYA = barrelBottomY - fillPctA * barrelHeight;

  const fillPctTotal = Math.min(Math.max(totalUnits / maxSyringeUnits, 0), 1);
  const liquidTopYTotal = barrelBottomY - fillPctTotal * barrelHeight;

  const isOutOfRange = totalUnits > maxSyringeUnits;

  // Syringe ticks
  const tickMarks: number[] = [];
  for (let i = 0; i <= maxSyringeUnits; i += (syringeSize === 100 ? 5 : 2)) {
    tickMarks.push(i);
  }

  return (
    <div className="grid gap-6 lg:grid-cols-12">
      {/* Parameters Panel (Left) */}
      <div className="lg:col-span-7 space-y-6">
        <GlassCard className="p-6">
          <h2 className="text-xl font-bold tracking-tight text-foreground mb-6 flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-cyan-400" />
            Dual-Peptide Blend Calculator
          </h2>

          <div className="space-y-6">
            {/* Syringe Capacity Selector */}
            <div className="space-y-2">
              <label className="text-xs font-semibold text-foreground/70 uppercase tracking-wider block">Syringe Calibration</label>
              <select
                value={syringeSize}
                onChange={(e) => setSyringeSize(parseInt(e.target.value))}
                className="w-full bg-white/[0.03] border border-white/[0.08] focus:border-cyan-500/50 rounded-lg px-2.5 py-2 text-xs text-foreground focus:outline-none cursor-pointer"
              >
                <option value={30} className="bg-slate-900">0.3 mL (30 units)</option>
                <option value={50} className="bg-slate-900">0.5 mL (50 units)</option>
                <option value={100} className="bg-slate-900">1.0 mL (100 units)</option>
              </select>
            </div>

            {/* Peptide A Configuration */}
            <GlassCard className="p-4 border-cyan-500/10 bg-cyan-500/[0.005] space-y-4">
              <h3 className="text-xs font-bold uppercase tracking-wider text-cyan-400">1st Draw: Peptide A</h3>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[10px] text-muted-foreground">Label</label>
                  <input
                    type="text"
                    value={nameA}
                    onChange={(e) => setNameA(e.target.value)}
                    className="w-full bg-white/[0.02] border border-white/[0.08] rounded px-2.5 py-1.5 text-xs text-foreground focus:outline-none"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] text-muted-foreground">Vial Size (mg)</label>
                  <input
                    type="number"
                    value={vialA || ""}
                    onChange={(e) => setVialA(Math.max(parseFloat(e.target.value) || 0, 0))}
                    className="w-full bg-white/[0.02] border border-white/[0.08] rounded px-2.5 py-1.5 text-xs text-foreground focus:outline-none"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] text-muted-foreground">BAC Water (mL)</label>
                  <input
                    type="number"
                    value={waterA || ""}
                    onChange={(e) => setWaterA(Math.max(parseFloat(e.target.value) || 0, 0.01))}
                    className="w-full bg-white/[0.02] border border-white/[0.08] rounded px-2.5 py-1.5 text-xs text-foreground focus:outline-none"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] text-muted-foreground">Dose Target (mcg)</label>
                  <input
                    type="number"
                    value={doseA || ""}
                    onChange={(e) => setDoseA(Math.max(parseFloat(e.target.value) || 0, 0))}
                    className="w-full bg-white/[0.02] border border-white/[0.08] rounded px-2.5 py-1.5 text-xs text-foreground focus:outline-none"
                  />
                </div>
              </div>
            </GlassCard>

            {/* Peptide B Configuration */}
            <GlassCard className="p-4 border-violet-500/10 bg-violet-500/[0.005] space-y-4">
              <h3 className="text-xs font-bold uppercase tracking-wider text-violet-400">2nd Draw: Peptide B</h3>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[10px] text-muted-foreground">Label</label>
                  <input
                    type="text"
                    value={nameB}
                    onChange={(e) => setNameB(e.target.value)}
                    className="w-full bg-white/[0.02] border border-white/[0.08] rounded px-2.5 py-1.5 text-xs text-foreground focus:outline-none"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] text-muted-foreground">Vial Size (mg)</label>
                  <input
                    type="number"
                    value={vialB || ""}
                    onChange={(e) => setVialB(Math.max(parseFloat(e.target.value) || 0, 0))}
                    className="w-full bg-white/[0.02] border border-white/[0.08] rounded px-2.5 py-1.5 text-xs text-foreground focus:outline-none"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] text-muted-foreground">BAC Water (mL)</label>
                  <input
                    type="number"
                    value={waterB || ""}
                    onChange={(e) => setWaterB(Math.max(parseFloat(e.target.value) || 0, 0.01))}
                    className="w-full bg-white/[0.02] border border-white/[0.08] rounded px-2.5 py-1.5 text-xs text-foreground focus:outline-none"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] text-muted-foreground">Dose Target (mcg)</label>
                  <input
                    type="number"
                    value={doseB || ""}
                    onChange={(e) => setDoseB(Math.max(parseFloat(e.target.value) || 0, 0))}
                    className="w-full bg-white/[0.02] border border-white/[0.08] rounded px-2.5 py-1.5 text-xs text-foreground focus:outline-none"
                  />
                </div>
              </div>
            </GlassCard>
          </div>
        </GlassCard>

        {/* Sequential draw targets */}
        <GlassCard className="p-6 space-y-4">
          <h3 className="text-sm font-semibold text-foreground flex items-center gap-1.5">
            <Info className="h-4.5 w-4.5 text-cyan-400" />
            Sequential Draw Guide
          </h3>

          <div className="space-y-3 text-xs leading-relaxed text-muted-foreground">
            <div className="flex items-start gap-2.5 p-3 rounded-lg bg-cyan-500/5 border border-cyan-500/10">
              <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded bg-cyan-500 text-[10px] font-bold text-white">1</span>
              <div>
                <p className="font-semibold text-foreground">Draw Peptide A ({nameA}) first:</p>
                <p className="mt-0.5">
                  Insert needle into the first vial and draw exactly <span className="font-semibold text-cyan-400 font-mono">{unitsA.toFixed(1)} Units</span> ({volMlA.toFixed(3)} mL).
                </p>
              </div>
            </div>

            <div className="flex items-start gap-2.5 p-3 rounded-lg bg-violet-500/5 border border-violet-500/10">
              <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded bg-violet-500 text-[10px] font-bold text-white">2</span>
              <div>
                <p className="font-semibold text-foreground">Draw Peptide B ({nameB}) second:</p>
                <p className="mt-0.5">
                  Insert needle into the second vial and draw slowly **until the plunger bottom line aligns exactly with** <span className="font-semibold text-violet-400 font-mono">{totalUnits.toFixed(1)} Units</span> (adding {unitsB.toFixed(1)} Units or {volMlB.toFixed(3)} mL).
                </p>
              </div>
            </div>
          </div>
        </GlassCard>
      </div>

      {/* Syringe Visualization (Right) */}
      <div className="lg:col-span-5 flex flex-col gap-6">
        <GlassCard className="p-6 flex-1 flex flex-col items-center justify-between min-h-[450px]">
          <div className="w-full text-center mb-4">
            <h3 className="text-base font-bold tracking-tight text-foreground">Blend Draw Visualizer</h3>
            <p className="text-xs text-muted-foreground mt-0.5">Sequential cumulative fills inside a single syringe</p>
          </div>

          <div className="relative w-full flex justify-center items-center h-[320px]">
            <svg
              width="150"
              height="320"
              viewBox="0 0 150 320"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              className="select-none"
            >
              {/* Syringe Cap/Tip */}
              <rect x="71" y="10" width="8" height="15" fill="#475569" rx="1" />
              <path d="M60 25 H90 L85 40 H65 Z" fill="#64748B" />

              {/* Syringe Plunger Rod */}
              <rect
                x="71"
                y={liquidTopYTotal}
                width="8"
                height={Math.max(275 - liquidTopYTotal, 0)}
                fill="url(#plungerShaftGrad)"
              />
              <ellipse cx="75" cy="278" rx="20" ry="4" fill="#334155" />

              {/* Liquid Content A (Bottom) */}
              <rect
                x="55"
                y={liquidTopYA}
                width="40"
                height={Math.max(barrelBottomY - liquidTopYA, 0)}
                fill="url(#liquidGradA)"
                opacity="0.8"
              />

              {/* Bubbles in A */}
              {Array.from({ length: 4 }).map((_, i) => {
                const bubbleX = 58 + (i * 31) % 32;
                const bubbleY = liquidTopYA + 10 + (i * 37) % Math.max(barrelBottomY - liquidTopYA - 15, 1);
                if (barrelBottomY - liquidTopYA < 15) return null;
                return (
                  <circle
                    key={`a-${i}`}
                    cx={bubbleX}
                    cy={bubbleY}
                    r={1}
                    fill="#ffffff"
                    opacity="0.25"
                    className="animate-particle-drift"
                    style={{ animationDelay: `${i * 0.5}s` }}
                  />
                );
              })}

              {/* Liquid Content B (Top) */}
              <rect
                x="55"
                y={liquidTopYTotal}
                width="40"
                height={Math.max(liquidTopYA - liquidTopYTotal, 0)}
                fill="url(#liquidGradB)"
                opacity="0.8"
              />

              {/* Bubbles in B */}
              {Array.from({ length: 4 }).map((_, i) => {
                const bubbleX = 58 + (i * 29) % 32;
                const bubbleY = liquidTopYTotal + 10 + (i * 41) % Math.max(liquidTopYA - liquidTopYTotal - 15, 1);
                if (liquidTopYA - liquidTopYTotal < 15) return null;
                return (
                  <circle
                    key={`b-${i}`}
                    cx={bubbleX}
                    cy={bubbleY}
                    r={1}
                    fill="#ffffff"
                    opacity="0.3"
                    className="animate-particle-drift"
                    style={{ animationDelay: `${i * 0.6}s` }}
                  />
                );
              })}

              {/* Plunger Rubber Seal */}
              <rect
                x="54"
                y={liquidTopYTotal - 2}
                width="42"
                height="6"
                fill="#0F172A"
                rx="1"
              />
              <path
                d={`M 54 ${liquidTopYTotal - 2} L 75 ${liquidTopYTotal - 6} L 96 ${liquidTopYTotal - 2} Z`}
                fill="#1E293B"
              />

              {/* Outer Barrel */}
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

              {/* Ticks */}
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

              {/* Cyan pointer (A) */}
              {!isOutOfRange && unitsA > 0 && (
                <g>
                  <line x1="51" y1={liquidTopYA} x2="99" y2={liquidTopYA} stroke="#06B6D4" strokeWidth="1.5" strokeDasharray="2 1" />
                  <path d={`M 103 ${liquidTopYA} L 109 ${liquidTopYA - 3} L 109 ${liquidTopYA + 3} Z`} fill="#06B6D4" />
                </g>
              )}

              {/* Purple pointer (Total) */}
              {!isOutOfRange && totalUnits > 0 && (
                <g>
                  <line x1="51" y1={liquidTopYTotal} x2="99" y2={liquidTopYTotal} stroke="#8B5CF6" strokeWidth="2" strokeDasharray="2 1" />
                  <path d={`M 103 ${liquidTopYTotal} L 109 ${liquidTopYTotal - 3.5} L 109 ${liquidTopYTotal + 3.5} Z`} fill="#8B5CF6" />
                </g>
              )}

              <defs>
                <linearGradient id="liquidGradA" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#0891B2" />
                  <stop offset="50%" stopColor="#22D3EE" />
                  <stop offset="100%" stopColor="#0E7490" />
                </linearGradient>
                <linearGradient id="liquidGradB" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#7C3AED" />
                  <stop offset="50%" stopColor="#A78BFA" />
                  <stop offset="100%" stopColor="#5B21B6" />
                </linearGradient>
                <linearGradient id="plungerShaftGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#475569" />
                  <stop offset="50%" stopColor="#cbd5e1" />
                  <stop offset="100%" stopColor="#334155" />
                </linearGradient>
              </defs>
            </svg>

            {/* Float Highlight Badge A */}
            {!isOutOfRange && unitsA > 0 && (
              <div
                className="absolute border border-cyan-500/30 bg-slate-950/80 rounded px-1.5 py-0.5 text-[8px] font-semibold text-cyan-400 font-mono shadow-md"
                style={{
                  top: `${Math.min(Math.max((liquidTopYA / 320) * 100, 10), 85)}%`,
                  left: "0px",
                  transform: "translateY(-50%)",
                }}
              >
                A: {unitsA.toFixed(1)} U
              </div>
            )}

            {/* Float Highlight Badge Total */}
            {!isOutOfRange && totalUnits > 0 && (
              <div
                className="absolute border border-purple-500/30 bg-slate-950/80 rounded px-1.5 py-0.5 text-[9px] font-semibold text-purple-400 font-mono shadow-md"
                style={{
                  top: `${Math.min(Math.max((liquidTopYTotal / 320) * 100, 10), 85)}%`,
                  right: "0px",
                  transform: "translateY(-50%)",
                }}
              >
                Total: {totalUnits.toFixed(1)} Units
              </div>
            )}
          </div>

          <div className="w-full mt-4 pt-4 border-t border-white/[0.06]">
            {isOutOfRange ? (
              <div className="flex gap-2.5 items-start p-3 rounded-lg border border-red-500/20 bg-red-500/5 text-red-400">
                <ShieldAlert className="h-4 w-4 shrink-0 mt-0.5" />
                <div className="text-xs">
                  <h4 className="font-semibold">Cumulative Dose Exceeds Capacity</h4>
                  <p className="mt-0.5 opacity-80">
                    The combined dose requires {totalUnits.toFixed(1)} units, but this syringe only holds {syringeSize} units. Decrease target doses or increase reconstitution water volumes.
                  </p>
                </div>
              </div>
            ) : (
              <div className="flex items-center justify-between p-3 rounded-lg bg-cyan-500/5 border border-cyan-500/10 text-xs">
                <span className="text-muted-foreground font-medium">Combined Draw Volume:</span>
                <span className="font-bold text-cyan-400 font-mono">
                  {totalUnits.toFixed(1)} Units ({totalVolumeMl.toFixed(3)} mL)
                </span>
              </div>
            )}
          </div>
        </GlassCard>
      </div>
    </div>
  );
}
