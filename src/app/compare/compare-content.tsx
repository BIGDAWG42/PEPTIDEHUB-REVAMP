"use client";

import { useState, useEffect } from "react";
import { GitCompare, Plus, Trash2, Search, ArrowRight, Dna, Info, X } from "lucide-react";
import Link from "next/link";
import { PageHeader } from "@/components/page-header";
import { GlassCard } from "@/components/glass-card";
import { Button } from "@/components/ui/button";
import { PEPTIDES_LIST } from "@/lib/peptides-data";

export function CompareContent() {
  const [compareIds, setCompareIds] = useState<string[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);

  // Load comparison list from localStorage on mount
  useEffect(() => {
    const list = JSON.parse(localStorage.getItem("compareList") || "[]");
    setCompareIds(list);
  }, []);

  const saveCompareList = (list: string[]) => {
    localStorage.setItem("compareList", JSON.stringify(list));
    setCompareIds(list);
  };

  const handleRemove = (id: string) => {
    const updated = compareIds.filter((item) => item !== id);
    saveCompareList(updated);
  };

  const handleAdd = (id: string) => {
    if (compareIds.length >= 3) {
      alert("You can compare a maximum of 3 peptides side-by-side.");
      return;
    }
    if (!compareIds.includes(id)) {
      const updated = [...compareIds, id];
      saveCompareList(updated);
    }
    setSearchQuery("");
    setIsDropdownOpen(false);
  };

  // Find peptide details matching selected IDs
  const comparedPeptides = compareIds
    .map((id) => PEPTIDES_LIST.find((p) => p.id === id || p.name.toLowerCase() === id.toLowerCase()))
    .filter(Boolean) as any[];

  // Filter available peptides for dropdown search (exclude already compared)
  const availablePeptides = PEPTIDES_LIST.filter(
    (p) =>
      !compareIds.includes(p.id) &&
      !compareIds.includes(p.name.toLowerCase()) &&
      (p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        p.researchCategory.toLowerCase().includes(searchQuery.toLowerCase()) ||
        p.commonNames.some((n) => n.toLowerCase().includes(searchQuery.toLowerCase())))
  );

  // Helper row specs
  const comparisonRows = [
    { label: "Research Class", key: "researchCategory" },
    { label: "CAS Number", key: "casNumber" },
    { label: "Molecular Weight", key: "molecularWeight" },
    { label: "Half-Life", key: "halfLife" },
    { label: "Regulatory Status", key: "researchStatus" },
    { label: "Mechanism of Action", key: "mechanismOfAction" },
    { label: "Storage Protocol", key: "storageInformation" },
    { label: "Stability Rules", key: "stabilityInformation" },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Compare Peptides"
        description="Select up to 3 research peptides to evaluate molecular details and protocols side-by-side"
      />

      {/* Select Peptide Search Bar */}
      <GlassCard className="p-4 relative">
        <div className="flex flex-col md:flex-row items-center gap-3">
          <div className="relative w-full">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
            <input
              type="text"
              placeholder="Search and add peptides to compare (e.g. BPC-157, Retatrutide)..."
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setIsDropdownOpen(true);
              }}
              onFocus={() => setIsDropdownOpen(true)}
              className="w-full bg-white/[0.03] border border-white/[0.08] focus:border-cyan-500/50 rounded-lg pl-10 pr-10 py-2 text-sm text-foreground focus:outline-none focus:ring-1 focus:ring-cyan-500/30"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery("")}
                className="absolute right-3 top-2.5 text-muted-foreground hover:text-foreground cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>

          {compareIds.length > 0 && (
            <Button
              variant="outline"
              size="sm"
              onClick={() => saveCompareList([])}
              className="rounded-lg border-red-500/20 text-red-400 hover:bg-red-500/10 cursor-pointer shrink-0 w-full md:w-auto"
            >
              Clear Comparison
            </Button>
          )}
        </div>

        {/* Dropdown Suggestions */}
        {isDropdownOpen && searchQuery && (
          <div className="absolute left-4 right-4 mt-2 bg-slate-950/90 border border-cyan-500/20 rounded-xl shadow-2xl z-50 max-h-60 overflow-y-auto divide-y divide-white/[0.06] backdrop-blur-xl">
            {availablePeptides.length > 0 ? (
              availablePeptides.map((p) => (
                <button
                  key={p.id}
                  onClick={() => handleAdd(p.id)}
                  className="w-full text-left px-4 py-3 hover:bg-cyan-500/10 transition-all flex items-center justify-between text-xs cursor-pointer group/item"
                >
                  <div>
                    <span className="font-bold text-foreground text-sm block group-hover/item:text-cyan-400 transition-colors">{p.name}</span>
                    <span className="text-muted-foreground text-[10px]">{p.researchCategory}</span>
                  </div>
                  <div className="flex h-6 w-6 items-center justify-center rounded-lg border border-white/[0.08] bg-white/[0.02] text-muted-foreground group-hover/item:border-cyan-500/35 group-hover/item:text-cyan-400 transition-all">
                    <Plus className="h-3.5 w-3.5" />
                  </div>
                </button>
              ))
            ) : (
              <div className="p-4 text-center text-xs text-muted-foreground">
                No matching peptides found
              </div>
            )}
          </div>
        )}
      </GlassCard>

      {comparedPeptides.length === 0 ? (
        /* Empty State */
        <GlassCard className="flex flex-col items-center justify-center px-6 py-16 text-center">
          <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-amber-500/10 to-orange-500/10 border border-amber-500/20">
            <GitCompare className="h-8 w-8 text-amber-400" />
          </div>
          <h3 className="mt-6 text-xl font-semibold tracking-tight">Comparison Desk Empty</h3>
          <p className="mx-auto mt-2 max-w-sm text-sm text-muted-foreground">
            Select compounds from the search selector above or browse our peptide database library to add items.
          </p>
          <div className="mt-6">
            <Link href="/library">
              <Button className="rounded-xl bg-gradient-to-r from-cyan-500 to-teal-500 px-5 text-white shadow-lg cursor-pointer">
                Browse Library
                <ArrowRight className="ml-1.5 h-4 w-4" />
              </Button>
            </Link>
          </div>
        </GlassCard>
      ) : (
        /* Comparison Layout Table */
        <div className="space-y-6">
          {/* Top selected peptide cards header */}
          <div className="grid gap-4 md:grid-cols-3">
            {comparedPeptides.map((pep) => (
              <GlassCard key={pep.id} className="p-4 flex flex-col justify-between border-t-2 border-t-cyan-500/40 relative" glow neon>
                <button
                  onClick={() => handleRemove(pep.id)}
                  className="absolute top-3 right-3 text-muted-foreground hover:text-red-400 transition-colors cursor-pointer"
                  title="Remove from comparison"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
                <div className="space-y-2">
                  <span className="text-[9px] uppercase tracking-wider font-semibold text-cyan-400">
                    {pep.researchCategory}
                  </span>
                  <h3 className="text-lg font-bold text-foreground">{pep.name}</h3>
                  <p className="text-xs text-muted-foreground line-clamp-2 leading-relaxed">
                    {pep.description}
                  </p>
                </div>
                <div className="mt-4 pt-3 border-t border-white/[0.04] flex items-center justify-between">
                  <span className="text-[10px] font-mono text-muted-foreground">{pep.casNumber}</span>
                  <Link
                    href={`/library/${pep.name.toLowerCase()}`}
                    className="text-xs font-semibold text-cyan-400 hover:underline flex items-center gap-0.5"
                  >
                    Profile <ArrowRight className="h-3 w-3" />
                  </Link>
                </div>
              </GlassCard>
            ))}

            {/* Empty slots placeholders */}
            {Array.from({ length: 3 - comparedPeptides.length }).map((_, idx) => (
              <GlassCard
                key={idx}
                onClick={() => {
                  setIsDropdownOpen(true);
                  const el = document.querySelector('input[type="text"]') as HTMLInputElement;
                  if (el) el.focus();
                }}
                className="p-8 border-2 border-dashed border-white/[0.05] hover:border-white/[0.1] hover:bg-white/[0.01] flex flex-col items-center justify-center text-center cursor-pointer transition-colors"
              >
                <div className="rounded-full bg-white/[0.03] p-3 text-muted-foreground/60 mb-2">
                  <Plus className="h-5 w-5" />
                </div>
                <span className="text-xs text-muted-foreground font-medium">Add peptide to compare</span>
              </GlassCard>
            ))}
          </div>

          {/* Matrix Table */}
          <GlassCard className="overflow-hidden" glow>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="border-b border-white/[0.08] bg-white/[0.03] text-muted-foreground uppercase tracking-wider text-[10px] font-semibold">
                    <th className="p-4 w-40">Specification</th>
                    {comparedPeptides.map((pep) => (
                      <th key={pep.id} className="p-4 min-w-[200px] font-bold text-foreground text-sm">
                        {pep.name}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/[0.06]">
                  {comparisonRows.map((row) => (
                    <tr key={row.key} className="hover:bg-white/[0.01] transition-colors">
                      <td className="p-4 font-semibold text-muted-foreground align-top">
                        {row.label}
                      </td>
                      {comparedPeptides.map((pep) => (
                        <td key={pep.id} className="p-4 leading-relaxed text-foreground align-top">
                          {pep[row.key] ? (
                            row.key === "mechanismOfAction" || row.key === "storageInformation" || row.key === "stabilityInformation" ? (
                              <p className="text-xs leading-relaxed max-w-sm whitespace-pre-line">
                                {pep[row.key]}
                              </p>
                            ) : (
                              <span className="font-medium">{pep[row.key]}</span>
                            )
                          ) : (
                            <span className="text-muted-foreground/50">—</span>
                          )}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </GlassCard>

          {/* Safety note */}
          <GlassCard className="p-4 border-amber-500/10 bg-amber-500/[0.01]">
            <div className="flex gap-2.5">
              <Info className="h-4 w-4 text-amber-400 shrink-0 mt-0.5" />
              <p className="text-[10px] leading-relaxed text-muted-foreground">
                All compared specifications, half-lives, and protocols represent scientific literature values for analytical reference. Standardize handles and clean storage requirements to guarantee chemical stability in your laboratory environment.
              </p>
            </div>
          </GlassCard>
        </div>
      )}
    </div>
  );
}
