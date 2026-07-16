"use client";

import { useState } from "react";
import { Copy, Check, Info, ArrowLeftRight, HelpCircle, Table, Calculator } from "lucide-react";
import { GlassCard } from "@/components/glass-card";
import { Button } from "@/components/ui/button";

type Unit = "mg" | "mcg" | "ml" | "units";

export function UnitConverter() {
  const [value, setValue] = useState<number>(250);
  const [fromUnit, setFromUnit] = useState<Unit>("mcg");
  const [toUnit, setToUnit] = useState<Unit>("units");
  const [isCopied, setIsCopied] = useState(false);

  // Concentration helper state (used if converting across mass/volume domains)
  const [vialSize, setVialSize] = useState<number>(5); // mg
  const [bacWater, setBacWater] = useState<number>(2); // mL
  const [customConcentration, setCustomConcentration] = useState<number>(2500); // mcg/mL
  const [useCustomConc, setUseCustomConc] = useState<boolean>(false);

  // Determine concentration (mcg/mL)
  const activeConcentrationMcgMl = useCustomConc 
    ? customConcentration 
    : (vialSize * 1000) / bacWater;

  // Check if conversion is cross-domain (mass <-> volume)
  const isMass = (u: Unit) => u === "mg" || u === "mcg";
  const isVolume = (u: Unit) => u === "ml" || u === "units";
  const isCrossDomain = (isMass(fromUnit) && isVolume(toUnit)) || (isVolume(fromUnit) && isMass(toUnit));

  // Perform conversion
  const calculateConversion = (): number => {
    if (value <= 0) return 0;
    if (fromUnit === toUnit) return value;

    // 1. Pure Mass conversions
    if (fromUnit === "mg" && toUnit === "mcg") return value * 1000;
    if (fromUnit === "mcg" && toUnit === "mg") return value / 1000;

    // 2. Pure Volume conversions
    if (fromUnit === "ml" && toUnit === "units") return value * 100;
    if (fromUnit === "units" && toUnit === "ml") return value / 100;

    // 3. Cross-Domain conversions (requires activeConcentrationMcgMl)
    if (isCrossDomain && activeConcentrationMcgMl <= 0) return 0;

    // Mass to Volume
    if (fromUnit === "mcg" && toUnit === "ml") {
      return value / activeConcentrationMcgMl;
    }
    if (fromUnit === "mg" && toUnit === "ml") {
      return (value * 1000) / activeConcentrationMcgMl;
    }
    if (fromUnit === "mcg" && toUnit === "units") {
      return (value / activeConcentrationMcgMl) * 100;
    }
    if (fromUnit === "mg" && toUnit === "units") {
      return ((value * 1000) / activeConcentrationMcgMl) * 100;
    }

    // Volume to Mass
    if (fromUnit === "ml" && toUnit === "mcg") {
      return value * activeConcentrationMcgMl;
    }
    if (fromUnit === "ml" && toUnit === "mg") {
      return (value * activeConcentrationMcgMl) / 1000;
    }
    if (fromUnit === "units" && toUnit === "mcg") {
      return (value / 100) * activeConcentrationMcgMl;
    }
    if (fromUnit === "units" && toUnit === "mg") {
      return ((value / 100) * activeConcentrationMcgMl) / 1000;
    }

    return 0;
  };

  const convertedValue = calculateConversion();

  // Unit details label
  const unitLabels: { [key in Unit]: string } = {
    mg: "Milligrams (mg)",
    mcg: "Micrograms (mcg)",
    ml: "Milliliters (mL)",
    units: "Syringe Units",
  };

  const handleCopy = async () => {
    try {
      const text = `${value} ${fromUnit} = ${convertedValue.toFixed(4)} ${toUnit}`;
      await navigator.clipboard.writeText(text);
      setIsCopied(true);
      setTimeout(() => setIsCopied(false), 2000);
    } catch (err) {
      console.error("Failed to copy:", err);
    }
  };

  // Generate Reference Matrix
  const referenceDosesMcg = [100, 250, 500, 750, 1000, 1500, 2000];

  return (
    <div className="grid gap-6 lg:grid-cols-12">
      {/* Conversion Panel (Left) */}
      <div className="lg:col-span-7 space-y-6">
        <GlassCard className="p-6">
          <h2 className="text-xl font-bold tracking-tight text-foreground mb-6 flex items-center gap-2">
            <ArrowLeftRight className="h-5 w-5 text-cyan-400" />
            Universal Unit Converter
          </h2>

          <div className="space-y-6">
            {/* Input Value */}
            <div className="space-y-2">
              <label className="text-sm font-semibold text-foreground/80">Input Value</label>
              <input
                type="number"
                value={value || ""}
                onChange={(e) => setValue(Math.max(parseFloat(e.target.value) || 0, 0))}
                className="w-full bg-white/[0.03] border border-white/[0.08] focus:border-cyan-500/50 rounded-lg px-3 py-2 text-sm text-foreground focus:outline-none focus:ring-1 focus:ring-cyan-500/30"
                placeholder="Enter value..."
              />
            </div>

            {/* From / To Unit Selectors */}
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-xs font-semibold text-foreground/70 uppercase tracking-wider">From Unit</label>
                <select
                  value={fromUnit}
                  onChange={(e) => setFromUnit(e.target.value as Unit)}
                  className="w-full bg-white/[0.03] border border-white/[0.08] focus:border-cyan-500/50 rounded-lg px-2.5 py-2 text-xs text-foreground focus:outline-none focus:ring-1 focus:ring-cyan-500/30 cursor-pointer"
                >
                  {Object.entries(unitLabels).map(([key, label]) => (
                    <option key={key} value={key} className="bg-slate-900">{label}</option>
                  ))}
                </select>
              </div>

              <div className="space-y-2">
                <label className="text-xs font-semibold text-foreground/70 uppercase tracking-wider">To Unit</label>
                <select
                  value={toUnit}
                  onChange={(e) => setToUnit(e.target.value as Unit)}
                  className="w-full bg-white/[0.03] border border-white/[0.08] focus:border-cyan-500/50 rounded-lg px-2.5 py-2 text-xs text-foreground focus:outline-none focus:ring-1 focus:ring-cyan-500/30 cursor-pointer"
                >
                  {Object.entries(unitLabels).map(([key, label]) => (
                    <option key={key} value={key} className="bg-slate-900">{label}</option>
                  ))}
                </select>
              </div>
            </div>

            {/* Concentration Context Sub-Panel */}
            {isCrossDomain && (
              <GlassCard className="p-4 border-cyan-500/10 bg-cyan-500/[0.01] space-y-4">
                <div className="flex justify-between items-center">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-cyan-400 flex items-center gap-1.5">
                    <Calculator className="h-3.5 w-3.5" />
                    Peptide Concentration Context
                  </h3>
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] text-muted-foreground">Custom Concentration</span>
                    <input
                      type="checkbox"
                      checked={useCustomConc}
                      onChange={(e) => setUseCustomConc(e.target.checked)}
                      className="rounded border-white/[0.1] bg-white/[0.05] text-cyan-500 focus:ring-0 cursor-pointer"
                    />
                  </div>
                </div>

                {useCustomConc ? (
                  <div className="space-y-2">
                    <div className="flex justify-between text-xs">
                      <span className="text-muted-foreground">Concentration (mcg/mL)</span>
                      <span className="font-semibold text-foreground">{customConcentration.toLocaleString()} mcg/mL</span>
                    </div>
                    <input
                      type="number"
                      value={customConcentration || ""}
                      onChange={(e) => setCustomConcentration(Math.max(parseFloat(e.target.value) || 0, 1))}
                      className="w-full bg-white/[0.02] border border-white/[0.08] rounded px-3 py-1.5 text-xs text-foreground focus:outline-none focus:ring-1 focus:ring-cyan-500/30"
                    />
                  </div>
                ) : (
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <div className="flex justify-between text-[10px]">
                        <span className="text-muted-foreground">Vial Size (mg)</span>
                        <span className="font-semibold text-foreground">{vialSize}mg</span>
                      </div>
                      <input
                        type="number"
                        value={vialSize || ""}
                        onChange={(e) => setVialSize(Math.max(parseFloat(e.target.value) || 0, 0))}
                        className="w-full bg-white/[0.02] border border-white/[0.08] rounded px-2.5 py-1.5 text-xs text-foreground focus:outline-none"
                      />
                    </div>
                    <div className="space-y-1">
                      <div className="flex justify-between text-[10px]">
                        <span className="text-muted-foreground">BAC Water (mL)</span>
                        <span className="font-semibold text-foreground">{bacWater}mL</span>
                      </div>
                      <input
                        type="number"
                        value={bacWater || ""}
                        onChange={(e) => setBacWater(Math.max(parseFloat(e.target.value) || 0, 0.01))}
                        step="0.1"
                        className="w-full bg-white/[0.02] border border-white/[0.08] rounded px-2.5 py-1.5 text-xs text-foreground focus:outline-none"
                      />
                    </div>
                  </div>
                )}

                <div className="flex items-center justify-between text-xs pt-2.5 border-t border-white/[0.04]">
                  <span className="text-muted-foreground">Resulting Concentration:</span>
                  <span className="font-semibold text-cyan-400 font-mono">
                    {((activeConcentrationMcgMl) / 1000).toFixed(2)} mg/mL ({activeConcentrationMcgMl.toLocaleString()} mcg/mL)
                  </span>
                </div>
              </GlassCard>
            )}

            {/* Results Output Box */}
            <div className="pt-4 border-t border-white/[0.06] space-y-3">
              <label className="text-xs font-semibold text-foreground/70 uppercase tracking-wider block">Conversion Result</label>
              <GlassCard className="flex items-center justify-between p-4" glow neon>
                <div className="space-y-1">
                  <span className="text-sm font-semibold text-muted-foreground">
                    {value} {fromUnit} =
                  </span>
                  <p className="text-2xl font-bold tracking-tight text-foreground font-mono">
                    {convertedValue % 1 === 0 ? convertedValue : convertedValue.toFixed(4)}
                    <span className="text-xs text-cyan-400 font-normal ml-1.5">{toUnit}</span>
                  </p>
                </div>

                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleCopy}
                  className="rounded-lg border-white/[0.08] bg-white/[0.03] shrink-0 cursor-pointer"
                >
                  {isCopied ? (
                    <Check className="h-4 w-4 text-emerald-400" />
                  ) : (
                    <Copy className="h-4 w-4" />
                  )}
                </Button>
              </GlassCard>
            </div>
          </div>
        </GlassCard>
      </div>

      {/* Lookup Table Panel (Right) */}
      <div className="lg:col-span-5 space-y-6">
        <GlassCard className="p-6 h-full flex flex-col justify-between">
          <div className="space-y-4">
            <h3 className="text-base font-bold tracking-tight text-foreground flex items-center gap-2">
              <Table className="h-5 w-5 text-cyan-400" />
              Common Dosage Matrix
            </h3>
            <p className="text-xs text-muted-foreground">
              Reference chart translating standard Microgram (mcg) targets to Draw Milliliters (mL) and insulin syringe Units at the current concentration of <span className="font-mono text-cyan-400 font-semibold">{activeConcentrationMcgMl.toLocaleString()} mcg/mL</span>.
            </p>

            <div className="overflow-hidden rounded-lg border border-white/[0.06] bg-white/[0.01]">
              <table className="w-full text-xs">
                <thead>
                  <tr className="border-b border-white/[0.06] bg-white/[0.03] text-left text-muted-foreground font-semibold">
                    <th className="p-2.5">Dose (mcg)</th>
                    <th className="p-2.5">Draw (mL)</th>
                    <th className="p-2.5">Units</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/[0.04]">
                  {referenceDosesMcg.map((mcg) => {
                    const ml = mcg / activeConcentrationMcgMl;
                    const units = ml * 100;
                    return (
                      <tr key={mcg} className="hover:bg-white/[0.01] transition-colors">
                        <td className="p-2.5 font-semibold text-foreground">{mcg} mcg</td>
                        <td className="p-2.5 font-mono text-muted-foreground">{ml.toFixed(3)} mL</td>
                        <td className="p-2.5 font-mono text-cyan-400 font-semibold">{units.toFixed(1)} Units</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          <div className="mt-6 pt-4 border-t border-white/[0.06] flex gap-2">
            <Info className="h-4 w-4 text-cyan-400 shrink-0 mt-0.5" />
            <p className="text-[10px] leading-relaxed text-muted-foreground">
              Insulin syringes are calibrated to a standard U-100 scale (where 100 units represents exactly 1.0 mL). Mass-to-volume relationships shift depending on the active concentration context.
            </p>
          </div>
        </GlassCard>
      </div>
    </div>
  );
}
