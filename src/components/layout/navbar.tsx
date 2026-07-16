"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, Dna } from "lucide-react";
import { cn } from "@/lib/utils";
import { NAV_ITEMS, ACCOUNT_NAV } from "@/lib/constants";
import { SearchBar } from "@/components/search-bar";
import { ThemeToggle } from "@/components/theme-toggle";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { useState } from "react";

export function Navbar() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 w-full border-b border-white/[0.06] bg-background/80 backdrop-blur-xl">
      <div className="flex h-14 items-center gap-4 px-4 lg:px-6">
        {/* Logo */}
        <Link href="/" className="flex items-center gap-2 font-bold tracking-tight hover:brightness-110 transition-all">
          <div className="relative h-8 w-8 flex items-center justify-center select-none hover:scale-105 transition-all">
            {/* Glowing neon halo */}
            <div className="absolute inset-0 rounded-full bg-cyan-500/20 blur-[8px] animate-pulse" />
            
            <svg className="h-8 w-8 relative z-10" viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
              {/* Cap (Flip-off seal) */}
              <rect x="35" y="10" width="30" height="8" rx="2" fill="url(#vialCapGradient)" className="stroke-cyan-400/30 stroke-[1]" />
              
              {/* Collar (Aluminum crimp neck) */}
              <rect x="40" y="18" width="20" height="6" fill="#94a3b8" />
              
              {/* Rubber stopper neck inside glass */}
              <path d="M42,24 L58,24 L58,30 L42,30 Z" fill="#475569" />
              
              {/* Glass Vial Body Outline */}
              <path d="M42,30 L30,36 L30,85 C30,89 34,92 38,92 L62,92 C66,92 70,89 70,85 L70,36 L58,30 Z" 
                    fill="url(#vialGlassBackground)" 
                    stroke="url(#vialGlassBorder)" 
                    strokeWidth="4" 
                    strokeLinejoin="round" />

              {/* Glowing Liquid inside the vial */}
              <g className="animate-[pulse_2.5s_infinite]">
                {/* Wave liquid path */}
                <path d="M32,58 C40,54 45,62 50,58 C55,54 60,62 68,58 L68,84 C68,88 64,90 60,90 L40,90 C36,90 32,88 32,84 Z" 
                      fill="url(#liquidGradient)" 
                      className="opacity-90" />
              </g>

              {/* Floating micro-particles rising up */}
              <circle cx="42" cy="78" r="1.5" className="fill-white/80 animate-[floatUp_3s_infinite]" />
              <circle cx="58" cy="72" r="1.0" className="fill-white/60 animate-[floatUp_4s_infinite_0.5s]" />
              <circle cx="50" cy="65" r="1.2" className="fill-white/70 animate-[floatUp_2.5s_infinite_1.2s]" />

              <defs>
                <style dangerouslySetInnerHTML={{__html: `
                  @keyframes floatUp {
                    0% { transform: translateY(12px); opacity: 0; }
                    50% { opacity: 0.8; }
                    100% { transform: translateY(-16px); opacity: 0; }
                  }
                `}} />
                
                <linearGradient id="vialCapGradient" x1="0" y1="0" x2="1" y2="0">
                  <stop offset="0%" stopColor="#06b6d4" />
                  <stop offset="100%" stopColor="#3b82f6" />
                </linearGradient>
                <linearGradient id="vialGlassBackground" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stopColor="#ffffff" stopOpacity="0.03" />
                  <stop offset="100%" stopColor="#ffffff" stopOpacity="0.08" />
                </linearGradient>
                <linearGradient id="vialGlassBorder" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stopColor="#ffffff" stopOpacity="0.15" />
                  <stop offset="100%" stopColor="#06b6d4" stopOpacity="0.4" />
                </linearGradient>
                <linearGradient id="liquidGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#06b6d4" stopOpacity="0.8" />
                  <stop offset="100%" stopColor="#3b82f6" stopOpacity="0.5" />
                </linearGradient>
              </defs>
            </svg>
          </div>
          <span className="hidden sm:inline">Peptide Hub</span>
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden items-center gap-1 lg:flex">
          {NAV_ITEMS.slice(1).map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-medium transition-colors",
                pathname === item.href
                  ? "bg-white/[0.08] text-foreground"
                  : "text-muted-foreground hover:bg-white/[0.04] hover:text-foreground"
              )}
            >
              {item.label}
            </Link>
          ))}
        </nav>

        {/* Search */}
        <div className="ml-auto hidden max-w-sm flex-1 lg:block">
          <SearchBar />
        </div>

        {/* Actions */}
        <div className="ml-auto flex items-center gap-1 lg:ml-0">
          <ThemeToggle />
          <Link href={ACCOUNT_NAV.href}>
            <Button variant="ghost" size="icon" className="h-9 w-9 rounded-lg hover:bg-white/[0.06]">
              <ACCOUNT_NAV.icon className="h-4 w-4 text-muted-foreground" />
              <span className="sr-only">Account</span>
            </Button>
          </Link>

          <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
            <SheetTrigger
              className="lg:hidden"
              render={
                <Button variant="ghost" size="icon" className="h-9 w-9 rounded-lg hover:bg-white/[0.06]">
                  <Menu className="h-4 w-4" />
                  <span className="sr-only">Menu</span>
                </Button>
              }
            />
            <SheetContent side="right" className="w-72 border-white/[0.06] bg-background/95 backdrop-blur-2xl">
              <SheetHeader>
              <SheetTitle className="flex items-center gap-2">
                <div className="relative h-5 w-5 flex items-center justify-center select-none">
                  {/* Glowing neon halo */}
                  <div className="absolute inset-0 rounded-full bg-cyan-500/20 blur-[6px] animate-pulse" />
                  
                  <svg className="h-5 w-5 relative z-10" viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
                    {/* Cap (Flip-off seal) */}
                    <rect x="35" y="10" width="30" height="8" rx="2" fill="url(#vialCapGradientMobile)" className="stroke-cyan-400/30 stroke-[1]" />
                    
                    {/* Collar (Aluminum crimp neck) */}
                    <rect x="40" y="18" width="20" height="6" fill="#94a3b8" />
                    
                    {/* Rubber stopper neck inside glass */}
                    <path d="M42,24 L58,24 L58,30 L42,30 Z" fill="#475569" />
                    
                    {/* Glass Vial Body Outline */}
                    <path d="M42,30 L30,36 L30,85 C30,89 34,92 38,92 L62,92 C66,92 70,89 70,85 L70,36 L58,30 Z" 
                          fill="url(#vialGlassBackgroundMobile)" 
                          stroke="url(#vialGlassBorderMobile)" 
                          strokeWidth="4" 
                          strokeLinejoin="round" />

                    {/* Glowing Liquid inside the vial */}
                    <g className="animate-[pulse_2.5s_infinite]">
                      <path d="M32,58 C40,54 45,62 50,58 C55,54 60,62 68,58 L68,84 C68,88 64,90 60,90 L40,90 C36,90 32,88 32,84 Z" 
                            fill="url(#liquidGradientMobile)" 
                            className="opacity-90" />
                    </g>

                    {/* Floating micro-particles rising up */}
                    <circle cx="42" cy="78" r="1.5" className="fill-white/80 animate-[floatUpMobile_3s_infinite]" />
                    <circle cx="58" cy="72" r="1.0" className="fill-white/60 animate-[floatUpMobile_4s_infinite_0.5s]" />
                    <circle cx="50" cy="65" r="1.2" className="fill-white/70 animate-[floatUpMobile_2.5s_infinite_1.2s]" />

                    <defs>
                      <style dangerouslySetInnerHTML={{__html: `
                        @keyframes floatUpMobile {
                          0% { transform: translateY(12px); opacity: 0; }
                          50% { opacity: 0.8; }
                          100% { transform: translateY(-16px); opacity: 0; }
                        }
                      `}} />
                      
                      <linearGradient id="vialCapGradientMobile" x1="0" y1="0" x2="1" y2="0">
                        <stop offset="0%" stopColor="#06b6d4" />
                        <stop offset="100%" stopColor="#3b82f6" />
                      </linearGradient>
                      <linearGradient id="vialGlassBackgroundMobile" x1="0" y1="0" x2="1" y2="1">
                        <stop offset="0%" stopColor="#ffffff" stopOpacity="0.03" />
                        <stop offset="100%" stopColor="#ffffff" stopOpacity="0.08" />
                      </linearGradient>
                      <linearGradient id="vialGlassBorderMobile" x1="0" y1="0" x2="1" y2="1">
                        <stop offset="0%" stopColor="#ffffff" stopOpacity="0.15" />
                        <stop offset="100%" stopColor="#06b6d4" stopOpacity="0.4" />
                      </linearGradient>
                      <linearGradient id="liquidGradientMobile" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#06b6d4" stopOpacity="0.8" />
                        <stop offset="100%" stopColor="#3b82f6" stopOpacity="0.5" />
                      </linearGradient>
                    </defs>
                  </svg>
                </div>
                Peptide Hub
              </SheetTitle>
            </SheetHeader>
              <div className="mt-6 px-2">
                <SearchBar className="mb-6" />
                <nav className="flex flex-col gap-1">
                  {NAV_ITEMS.map((item) => (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={() => setMobileOpen(false)}
                      className={cn(
                        "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors",
                        pathname === item.href
                          ? "bg-white/[0.08] text-foreground"
                          : "text-muted-foreground hover:bg-white/[0.04] hover:text-foreground"
                      )}
                    >
                      <item.icon className="h-4 w-4" />
                      {item.label}
                    </Link>
                  ))}
                </nav>
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
}
