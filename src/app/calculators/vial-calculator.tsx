"use client";

import { useState } from "react";
import { Info, HelpCircle, DollarSign, Calendar, Clock, FlaskConical, AlertCircle, TrendingDown } from "lucide-react";
import { GlassCard } from "@/components/glass-card";
import { Button } from "@/components/ui/button";

type Frequency = "daily" | "twice_daily" | "eod" | "3x_week" | "weekly";

export function VialCalculator() {
  // Input states
  const [vialSize, setVialSize] = useState<number>(10); // mg
  const [bacWater, setBacWater] = useState<number>(2); // mL
  const [targetDose, setTargetDose] = useState<number>(250); // mcg
  const [frequency, setFrequency] = useState<Frequency>("daily");
  const [vialCost, setVialCost] = useState<string>("");

  // Mathematics
  const totalDoses = (vialSize * 1000) / targetDose;
  
  const concentrationMcgMl = (vialSize * 1000) / bacWater;
  const drawVolumeMl = targetDose / concentrationMcgMl;
  const drawUnits = drawVolumeMl * 100;

  // Doses per day multiplier
  const dosesPerDay: { [key in Frequency]: number } = {
    daily: 1,
    twice_daily: 2,
    eod: 0.5,
    "3x_week": 3 / 7,
    weekly: 1 / 7,
  };

  const activeDosesPerDay = dosesPerDay[frequency];
  const lifespanDays = totalDoses / activeDosesPerDay;
  const lifespanWeeks = lifespanDays / 7;

  // Cost calculations
  const parsedCost = parseFloat(vialCost) || 0;
  const costPerDose = parsedCost > 0 ? parsedCost / totalDoses : 0;
  const costPerWeek = parsedCost > 0 ? costPerDose * activeDosesPerDay * 7 : 0;

  // Generate weekly timeline depletion mapping
  const generateTimeline = () => {
    if (!isFinite(lifespanWeeks) || lifespanWeeks <= 0 || totalDoses <= 0) return [];
    
    const timeline = [];
    const totalWeeksCount = Math.ceil(lifespanWeeks);
    const dosesPerWeek = activeDosesPerDay * 7;
    
    let remainingPeptideMg = vialSize;
    let remainingVolumeMl = bacWater;
    
    for (let week = 1; week <= totalWeeksCount; week++) {
      const dosesDrawnThisWeek = Math.min(dosesPerWeek, (remainingPeptideMg * 1000) / targetDose);
      const peptideDrawnMg = (dosesDrawnThisWeek * targetDose) / 1000;
      const volumeDrawnMl = dosesDrawnThisWeek * drawVolumeMl;

      remainingPeptideMg = Math.max(remainingPeptideMg - peptideDrawnMg, 0);
      remainingVolumeMl = Math.max(remainingVolumeMl - volumeDrawnMl, 0);
      
      const percentRemaining = Math.max((remainingPeptideMg / vialSize) * 100, 0);

      timeline.push({
        week,
        remainingPeptideMg,
        remainingVolumeMl,
        percentRemaining,
        isDepleted: remainingPeptideMg <= 0,
      });
    }

    return timeline.slice(0, 8); // Display first 8 weeks max to keep UI clean
  };

  const timelineData = generateTimeline();

  const frequencyLabels: { [key in Frequency]: string } = {
    daily: "Daily (Once a day)",
    twice_daily: "Twice Daily (2x a day)",
    eod: "Every Other Day (EOD)",
    "3x_week": "3 Times a Week",
    weekly: "Weekly (Once a week)",
  };

  return (
    <div className="grid gap-6 lg:grid-cols-12">
      {/* Parameters Panel (Left) */}
      <div className="lg:col-span-7 space-y-6">
        <GlassCard className="p-6">
          <h2 className="text-xl font-bold tracking-tight text-foreground mb-6 flex items-center gap-2">
            <FlaskConical className="h-5 w-5 text-cyan-400" />
            Vial Yield Planner
          </h2>

          <div className="space-y-5">
            {/* Vial size parameter */}
            <div className="space-y-2">
              <div className="flex justify-between items-center">
                <label className="text-sm font-semibold text-foreground/80">Peptide Weight in Vial (mg)</label>
                <span className="text-xs font-mono text-cyan-400 font-semibold">{vialSize} mg</span>
              </div>
              <input
                type="number"
                value={vialSize || ""}
                onChange={(e) => setVialSize(Math.max(parseFloat(e.target.value) || 0, 0))}
                className="w-full bg-white/[0.03] border border-white/[0.08] focus:border-cyan-500/50 rounded-lg px-3 py-2 text-sm text-foreground focus:outline-none"
                placeholder="e.g. 10"
              />
              <div className="flex flex-wrap gap-1.5 mt-1.5">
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

            {/* Reconstitution water parameter */}
            <div className="space-y-2">
              <div className="flex justify-between items-center">
                <label className="text-sm font-semibold text-foreground/80">Reconstitution Volume (mL)</label>
                <span className="text-xs font-mono text-cyan-400 font-semibold">{bacWater} mL</span>
              </div>
              <input
                type="number"
                value={bacWater || ""}
                onChange={(e) => setBacWater(Math.max(parseFloat(e.target.value) || 0, 0.01))}
                step="0.1"
                className="w-full bg-white/[0.03] border border-white/[0.08] focus:border-cyan-500/50 rounded-lg px-3 py-2 text-sm text-foreground focus:outline-none"
                placeholder="e.g. 2"
              />
            </div>

            {/* Dose parameter */}
            <div className="space-y-2">
              <div className="flex justify-between items-center">
                <label className="text-sm font-semibold text-foreground/80">Target Single Dose (mcg)</label>
                <span className="text-xs font-mono text-cyan-400 font-semibold">{targetDose} mcg</span>
              </div>
              <input
                type="number"
                value={targetDose || ""}
                onChange={(e) => setTargetDose(Math.max(parseFloat(e.target.value) || 0, 0.01))}
                className="w-full bg-white/[0.03] border border-white/[0.08] focus:border-cyan-500/50 rounded-lg px-3 py-2 text-sm text-foreground focus:outline-none"
                placeholder="e.g. 250"
              />
              <div className="flex flex-wrap gap-1.5 mt-1.5">
                {[100, 250, 500, 750, 1000].map((val) => (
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

            {/* Injection frequency and cost */}
            <div className="grid grid-cols-2 gap-4 pt-3 border-t border-white/[0.06]">
              <div className="space-y-2">
                <label className="text-xs font-semibold text-foreground/70 uppercase tracking-wider">Injection Frequency</label>
                <select
                  value={frequency}
                  onChange={(e) => setFrequency(e.target.value as Frequency)}
                  className="w-full bg-white/[0.03] border border-white/[0.08] focus:border-cyan-500/50 rounded-lg px-2.5 py-2 text-xs text-foreground focus:outline-none cursor-pointer"
                >
                  {Object.entries(frequencyLabels).map(([key, label]) => (
                    <option key={key} value={key} className="bg-slate-900">{label}</option>
                  ))}
                </select>
              </div>

              <div className="space-y-2">
                <label className="text-xs font-semibold text-foreground/70 uppercase tracking-wider">Vial Cost (Optional)</label>
                <div className="relative">
                  <span className="absolute left-3 top-2 text-xs text-muted-foreground">$</span>
                  <input
                    type="number"
                    value={vialCost}
                    onChange={(e) => setVialCost(e.target.value)}
                    className="w-full bg-white/[0.03] border border-white/[0.08] focus:border-cyan-500/50 rounded-lg pl-6 pr-3 py-2 text-xs text-foreground focus:outline-none"
                    placeholder="e.g. 65.00"
                  />
                </div>
              </div>
            </div>
          </div>
        </GlassCard>

        {/* Calculation Summaries Grid */}
        <div className="grid grid-cols-2 gap-4">
          <GlassCard className="p-4 flex flex-col justify-between" glow neon>
            <span className="text-xs text-muted-foreground font-medium flex items-center gap-1">
              <Calendar className="h-3.5 w-3.5 text-cyan-400" />
              Vial Lifespan
            </span>
            <div className="mt-2.5">
              <span className="text-2xl font-bold tracking-tight text-foreground">
                {isNaN(lifespanDays) || !isFinite(lifespanDays) ? "0" : Math.floor(lifespanDays)}
              </span>
              <span className="text-xs text-muted-foreground ml-1">days</span>
            </div>
            <div className="text-[10px] text-muted-foreground mt-1">
              (~{isNaN(lifespanWeeks) || !isFinite(lifespanWeeks) ? "0" : lifespanWeeks.toFixed(1)} weeks)
            </div>
          </GlassCard>

          <GlassCard className="p-4 flex flex-col justify-between" glow neon>
            <span className="text-xs text-muted-foreground font-medium flex items-center gap-1">
              <Clock className="h-3.5 w-3.5 text-teal-400" />
              Draw specifications
            </span>
            <div className="mt-2.5">
              <span className="text-2xl font-bold tracking-tight text-foreground font-mono">
                {drawUnits.toFixed(1)}
              </span>
              <span className="text-xs text-teal-400 font-semibold ml-1">Units</span>
            </div>
            <div className="text-[10px] text-muted-foreground mt-1">
              or {drawVolumeMl.toFixed(3)} mL per dose
            </div>
          </GlassCard>

          {parsedCost > 0 && (
            <>
              <GlassCard className="p-4 flex flex-col justify-between" glow neon>
                <span className="text-xs text-muted-foreground font-medium flex items-center gap-1">
                  <DollarSign className="h-3.5 w-3.5 text-emerald-400" />
                  Cost Per Dose
                </span>
                <div className="mt-2.5">
                  <span className="text-2xl font-bold tracking-tight text-foreground font-mono">
                    ${costPerDose.toFixed(2)}
                  </span>
                  <span className="text-xs text-muted-foreground ml-1">/ draw</span>
                </div>
                <div className="text-[10px] text-muted-foreground mt-1">
                  based on ${parsedCost.toFixed(2)} vial price
                </div>
              </GlassCard>

              <GlassCard className="p-4 flex flex-col justify-between" glow neon>
                <span className="text-xs text-muted-foreground font-medium flex items-center gap-1">
                  <DollarSign className="h-3.5 w-3.5 text-purple-400" />
                  Cost Per Week
                </span>
                <div className="mt-2.5">
                  <span className="text-2xl font-bold tracking-tight text-foreground font-mono">
                    ${costPerWeek.toFixed(2)}
                  </span>
                  <span className="text-xs text-muted-foreground ml-1">/ week</span>
                </div>
                <div className="text-[10px] text-muted-foreground mt-1">
                  at {frequencyLabels[frequency].split(" ")[0]}
                </div>
              </GlassCard>
            </>
          )}
        </div>
      </div>

      {/* Depletion Timeline (Right) */}
      <div className="lg:col-span-5 space-y-6">
        <GlassCard className="p-6 h-full flex flex-col justify-between">
          <div className="space-y-4">
            <h3 className="text-base font-bold tracking-tight text-foreground flex items-center gap-2">
              <TrendingDown className="h-5 w-5 text-cyan-400" />
              Vial Depletion Schedule
            </h3>
            <p className="text-xs text-muted-foreground">
              Estimated depletion timeline of remaining active peptide (mg) and liquid volume (mL) week-by-week.
            </p>

            <div className="space-y-3.5 mt-4">
              <div className="flex items-center justify-between text-[10px] font-semibold text-muted-foreground uppercase tracking-wider pb-1.5 border-b border-white/[0.04]">
                <span>Timeline</span>
                <span>Active Peptide / Volume</span>
              </div>

              {timelineData.length > 0 ? (
                timelineData.map((data) => (
                  <div key={data.week} className="space-y-1.5">
                    <div className="flex justify-between text-xs font-medium">
                      <span className="text-foreground/90">Week {data.week}</span>
                      <span className="font-mono text-muted-foreground">
                        {data.remainingPeptideMg.toFixed(2)}mg / {data.remainingVolumeMl.toFixed(2)}mL
                      </span>
                    </div>
                    {/* Depletion Progress Bar */}
                    <div className="h-2 w-full bg-white/[0.04] rounded-full overflow-hidden border border-white/[0.02]">
                      <div
                        className="h-full bg-gradient-to-r from-cyan-500 to-teal-500 transition-all duration-300"
                        style={{ width: `${data.percentRemaining}%` }}
                      />
                    </div>
                  </div>
                ))
              ) : (
                <div className="text-center py-8 text-xs text-muted-foreground flex flex-col items-center justify-center gap-2">
                  <AlertCircle className="h-8 w-8 text-muted-foreground/30" />
                  Please enter parameters to view the schedule.
                </div>
              )}
            </div>
          </div>

          <div className="mt-6 pt-4 border-t border-white/[0.06] flex gap-2">
            <Info className="h-4 w-4 text-cyan-400 shrink-0 mt-0.5" />
            <p className="text-[10px] leading-relaxed text-muted-foreground">
              Calculations assume zero needle-dead-space volume waste. Actual yields may vary slightly depending on syringe draw precision.
            </p>
          </div>
        </GlassCard>
      </div>
    </div>
  );
}
