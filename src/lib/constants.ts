import {
  Home,
  Library,
  Calculator,
  GitCompareArrows,
  FlaskConical,
  User,
  Sparkles,
  type LucideIcon,
} from "lucide-react";

export const APP_NAME = "Peptide Hub";
export const APP_DESCRIPTION = "Scientific peptide research and education platform";

export interface NavItem {
  label: string;
  href: string;
  icon: LucideIcon;
  description?: string;
}

export const NAV_ITEMS: NavItem[] = [
  { label: "Home", href: "/", icon: Home, description: "Dashboard" },
  { label: "Library", href: "/library", icon: Library, description: "Peptide database" },
  { label: "Calculators", href: "/calculators", icon: Calculator, description: "Research calculators" },
  { label: "Compare", href: "/compare", icon: GitCompareArrows, description: "Compare peptides" },
  { label: "Research", href: "/research", icon: FlaskConical, description: "Research database" },
  { label: "AI Assistant", href: "/assistant", icon: Sparkles, description: "AI research guidance" },
];

export const ACCOUNT_NAV: NavItem = {
  label: "Account",
  href: "/account",
  icon: User,
  description: "Your account",
};

export const STATS = [
  { label: "Peptides", value: "500+" },
  { label: "Studies", value: "1,200+" },
  { label: "Categories", value: "50+" },
  { label: "Researchers", value: "10K+" },
];
