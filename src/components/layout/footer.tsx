"use client";

import { useState } from "react";
import Link from "next/link";

export function Footer() {
  const [activeModal, setActiveModal] = useState<"terms" | "privacy" | "disclaimer" | null>(null);

  return (
    <footer className="hidden border-t border-white/[0.06] bg-background/50 lg:block">
      <div className="mx-auto max-w-7xl px-6 py-8">
        <div className="flex flex-col items-center gap-4 sm:flex-row sm:justify-between">
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <div className="relative h-5 w-5 flex items-center justify-center select-none">
              {/* Glowing neon halo */}
              <div className="absolute inset-0 rounded-full bg-cyan-500/20 blur-[6px] animate-pulse" />
              
              <svg className="h-5 w-5 relative z-10" viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
                {/* Cap (Flip-off seal) */}
                <rect x="35" y="10" width="30" height="8" rx="2" fill="url(#vialCapGradientFooter)" className="stroke-cyan-400/30 stroke-[1]" />
                
                {/* Collar (Aluminum crimp neck) */}
                <rect x="40" y="18" width="20" height="6" fill="#94a3b8" />
                
                {/* Rubber stopper neck inside glass */}
                <path d="M42,24 L58,24 L58,30 L42,30 Z" fill="#475569" />
                
                {/* Glass Vial Body Outline */}
                <path d="M42,30 L30,36 L30,85 C30,89 34,92 38,92 L62,92 C66,92 70,89 70,85 L70,36 L58,30 Z" 
                      fill="url(#vialGlassBackgroundFooter)" 
                      stroke="url(#vialGlassBorderFooter)" 
                      strokeWidth="4" 
                      strokeLinejoin="round" />

                {/* Glowing Liquid inside the vial */}
                <g className="animate-[pulse_2.5s_infinite]">
                  <path d="M32,58 C40,54 45,62 50,58 C55,54 60,62 68,58 L68,84 C68,88 64,90 60,90 L40,90 C36,90 32,88 32,84 Z" 
                        fill="url(#liquidGradientFooter)" 
                        className="opacity-90" />
                </g>

                {/* Floating micro-particles rising up */}
                <circle cx="42" cy="78" r="1.5" className="fill-white/80 animate-[floatUpFooter_3s_infinite]" />
                <circle cx="58" cy="72" r="1.0" className="fill-white/60 animate-[floatUpFooter_4s_infinite_0.5s]" />
                <circle cx="50" cy="65" r="1.2" className="fill-white/70 animate-[floatUpFooter_2.5s_infinite_1.2s]" />

                <defs>
                  <style dangerouslySetInnerHTML={{__html: `
                    @keyframes floatUpFooter {
                      0% { transform: translateY(12px); opacity: 0; }
                      50% { opacity: 0.8; }
                      100% { transform: translateY(-16px); opacity: 0; }
                    }
                  `}} />
                  
                  <linearGradient id="vialCapGradientFooter" x1="0" y1="0" x2="1" y2="0">
                    <stop offset="0%" stopColor="#06b6d4" />
                    <stop offset="100%" stopColor="#3b82f6" />
                  </linearGradient>
                  <linearGradient id="vialGlassBackgroundFooter" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stopColor="#ffffff" stopOpacity="0.03" />
                    <stop offset="100%" stopColor="#ffffff" stopOpacity="0.08" />
                  </linearGradient>
                  <linearGradient id="vialGlassBorderFooter" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stopColor="#ffffff" stopOpacity="0.15" />
                    <stop offset="100%" stopColor="#06b6d4" stopOpacity="0.4" />
                  </linearGradient>
                  <linearGradient id="liquidGradientFooter" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#06b6d4" stopOpacity="0.8" />
                    <stop offset="100%" stopColor="#3b82f6" stopOpacity="0.5" />
                  </linearGradient>
                </defs>
              </svg>
            </div>
            <span>Peptide Hub — Scientific Research Platform | Developed by Vector Labs</span>
          </div>
          <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-muted-foreground">
            <Link href="/" className="hover:text-foreground transition-colors">Home</Link>
            <Link href="/library" className="hover:text-foreground transition-colors">Library</Link>
            <Link href="/research" className="hover:text-foreground transition-colors">Research</Link>
            <button onClick={() => setActiveModal("terms")} className="hover:text-foreground transition-colors cursor-pointer text-left focus:outline-none">Terms &amp; Conditions</button>
            <button onClick={() => setActiveModal("privacy")} className="hover:text-foreground transition-colors cursor-pointer text-left focus:outline-none">Privacy Policy</button>
            <button onClick={() => setActiveModal("disclaimer")} className="hover:text-foreground transition-colors cursor-pointer text-left focus:outline-none">Disclaimer</button>
            <span>© {new Date().getFullYear()} Peptide Hub | Made by Vector Labs</span>
          </div>
        </div>
        <div className="mt-6 border-t border-white/[0.04] pt-4 text-center">
          <p className="text-[10px] text-muted-foreground/40 max-w-4xl mx-auto leading-relaxed uppercase tracking-wider">
            Laboratory Use Only — All compounds listed on Peptide Hub are intended solely for chemical characterization and in vitro analysis. Not approved for human consumption.
          </p>
        </div>
      </div>

      {/* 
        ==================== LEGAL DISCLAIMERS MODAL OVERLAY ==================== 
      */}
      {activeModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-md p-4">
          <div className="bg-slate-950/95 border border-white/[0.08] max-w-2xl w-full rounded-2xl p-6 relative shadow-2xl flex flex-col max-h-[85vh]">
            {/* Modal Title */}
            <div className="flex justify-between items-center border-b border-white/[0.06] pb-3.5 mb-4 shrink-0">
              <h3 className="text-sm font-bold text-foreground uppercase tracking-wider">
                {activeModal === "terms" && "Terms & Conditions"}
                {activeModal === "privacy" && "Privacy Policy"}
                {activeModal === "disclaimer" && "Platform Disclaimer"}
              </h3>
              <button 
                onClick={() => setActiveModal(null)}
                className="text-muted-foreground hover:text-foreground text-xs font-mono cursor-pointer"
              >
                CLOSE
              </button>
            </div>
            
            {/* Scrollable Content */}
            <div className="overflow-y-auto pr-2 space-y-4 text-xs text-muted-foreground leading-relaxed font-mono">
              {activeModal === "terms" && (
                <>
                  <p className="font-bold text-foreground">1. LABORATORY USE COMPLIANCE</p>
                  <p>All materials provided on Peptide Hub are intended solely for scientific research, in vitro evaluation, and chemical analysis. You agree that under no circumstances shall these compounds be used for human ingestion, veterinary testing, or clinical diagnostics.</p>
                  <p className="font-bold text-foreground">2. RESEARCHER ELIGIBILITY</p>
                  <p>By browsing this database or using our cycle planners, you certify that you are a qualified scientific investigator affiliated with an authorized laboratory or academic institution.</p>
                  <p className="font-bold text-foreground">3. PLATFORM LIMITATIONS</p>
                  <p>Peptide Hub provides reference information sourced from public clinical journals. We make no guarantees regarding the completeness, pharmacological efficacy, or safety parameters of the compounds listed.</p>
                </>
              )}
              {activeModal === "privacy" && (
                <>
                  <p className="font-bold text-foreground">1. LOCAL TELEMETRY DATA</p>
                  <p>Peptide Hub values researcher privacy. All cycle calendars, favorites lists, and custom folders created on this platform are stored locally on your device via browser local storage. No proprietary chemical protocols are sent to external servers.</p>
                  <p className="font-bold text-foreground">2. SECURE SIMULATED BILLING</p>
                  <p>Billing information processed during the simulated Professional upgrade is encrypted locally. No actual credit card details are retained or transmitted over the network.</p>
                </>
              )}
              {activeModal === "disclaimer" && (
                <>
                  <p className="font-bold text-foreground">1. STRICT CHEMICAL WARRANTY DISCLAIMER</p>
                  <p>PEPTIDE HUB PROVIDES ALL DATABASE MATERIAL AND RECONSTITUTION CALCULATORS ON AN "AS IS" AND "AS AVAILABLE" BASIS. WE DISCLAIM ALL WARRANTIES, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE EFFICACY, PURITY, AND PHYSICAL STABILITY OF THE COMPOUNDS INVOLVED.</p>
                  <p className="font-bold text-foreground">2. CLINICAL TRANSCRIPT DISCLAIMER</p>
                  <p>The publications indexed in our Research Database represent historical peer-reviewed papers. They are provided purely as educational literature. Peptide Hub does not endorse the therapeutic administration of any chemical or compound.</p>
                </>
              )}
            </div>
            
            {/* Close Button */}
            <div className="mt-5 pt-3.5 border-t border-white/[0.06] flex justify-end shrink-0">
              <button 
                onClick={() => setActiveModal(null)}
                className="px-4 py-2 bg-white/[0.05] border border-white/[0.08] hover:bg-white/[0.08] text-foreground font-semibold rounded-lg text-xs cursor-pointer transition-colors"
              >
                Acknowledge & Close
              </button>
            </div>
          </div>
        </div>
      )}
    </footer>
  );
}
