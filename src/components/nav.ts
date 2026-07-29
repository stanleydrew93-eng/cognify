import {
  BookOpen, Braces, Brain, Compass, FileText, Gauge, HelpCircle, History,
  Info, Languages, Layers, Library, MessageCircleQuestion, Minimize2,
  Settings as SettingsIcon, Smile, Sparkles, SlidersHorizontal,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";

export interface NavItem {
  href: string;
  label: string;
  icon: LucideIcon;
  note: string;
}

export interface NavGroup {
  label: string;
  items: NavItem[];
}

export const NAV: NavGroup[] = [
  {
    label: "Read & Write",
    items: [
      { href: "/", label: "Home", icon: Compass, note: "Dashboard and quick start" },
      { href: "/playground", label: "Playground", icon: Layers, note: "All five modes as tabs" },
      { href: "/adapt", label: "Adapt", icon: SlidersHorizontal, note: "Re-level to a reading grade" },
      { href: "/summarize", label: "Summarize", icon: Minimize2, note: "Compress to one third" },
      { href: "/expand", label: "Expand", icon: Sparkles, note: "Double the length with scaffolding" },
      { href: "/translate", label: "Translate", icon: Languages, note: "Six languages, locks intact" },
      { href: "/ask", label: "Ask Scrybe", icon: MessageCircleQuestion, note: "Source-grounded Q&A" },
      { href: "/explain-code", label: "Explain code", icon: Braces, note: "Streaming code walkthroughs" },
    ],
  },
  {
    label: "Library",
    items: [
      { href: "/prompts", label: "Prompts", icon: Library, note: "43 curated instructions" },
      { href: "/expressions", label: "Expressions", icon: Smile, note: "All 50 Scrybe faces" },
      { href: "/sessions", label: "Sessions", icon: FileText, note: "Saved work, local only" },
      { href: "/history", label: "History", icon: History, note: "Every run you've made" },
    ],
  },
  {
    label: "Insights",
    items: [{ href: "/analytics", label: "Analytics", icon: Gauge, note: "Charts and reading insights" }],
  },
  {
    label: "Settings",
    items: [
      { href: "/settings", label: "Settings", icon: SettingsIcon, note: "55 controls, 4 presets" },
      { href: "/faq", label: "FAQ", icon: HelpCircle, note: "How the lock engine works" },
      { href: "/about", label: "About", icon: Info, note: "Why COGNIFY exists" },
    ],
  },
];

export const ALL_ROUTES = NAV.flatMap((g) => g.items);
export const ICONS = { BookOpen, Brain };
