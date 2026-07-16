"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { Home, Library, Calculator, GitCompareArrows, User } from "lucide-react";

const MOBILE_TABS = [
  { label: "Home", href: "/", icon: Home },
  { label: "Library", href: "/library", icon: Library },
  { label: "Calc", href: "/calculators", icon: Calculator },
  { label: "Compare", href: "/compare", icon: GitCompareArrows },
  { label: "Account", href: "/account", icon: User },
];

export function MobileNav() {
  const pathname = usePathname();

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 border-t border-white/[0.06] bg-background/90 backdrop-blur-xl lg:hidden">
      <div className="flex h-16 items-center justify-around px-2 pb-safe">
        {MOBILE_TABS.map((tab) => {
          const isActive = tab.href === "/" ? pathname === "/" : pathname.startsWith(tab.href);
          return (
            <Link
              key={tab.href}
              href={tab.href}
              className={cn(
                "flex flex-col items-center gap-0.5 rounded-lg px-3 py-1.5 text-[10px] font-medium transition-colors",
                isActive
                  ? "text-cyan-400"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              <tab.icon className={cn("h-5 w-5", isActive && "text-cyan-400")} />
              {tab.label}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
