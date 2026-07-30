"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import { Command, PanelLeftClose, PanelLeftOpen, Moon, Sun, MessageCircle } from "lucide-react";
import { NAV } from "./nav";
import Scrybe from "./Scrybe";
import AIChat from "./AIChat";
import { useStore, type Theme } from "@/lib/store";
import {
  CommandPalette, OnboardingChecklist, ShortcutsOverlay, ThemeSync, useGlobalHotkeys,
} from "./overlays";
import { cx } from "./ui";

const THEMES: Theme[] = ["light", "sepia", "dark"];
const THEME_LABEL: Record<Theme, string> = { light: "Ivory", sepia: "Sepia", dark: "Olive-black" };

export default function AppShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const collapsed = useStore((s) => s.settings.sidebarCollapsed);
  const theme = useStore((s) => s.settings.theme);
  const setSetting = useStore((s) => s.setSetting);
  const markStep = useStore((s) => s.markStep);
  const { palette, setPalette, shortcuts, setShortcuts } = useGlobalHotkeys();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  const cycleTheme = () => {
    setSetting("theme", THEMES[(THEMES.indexOf(theme) + 1) % THEMES.length]);
    markStep("changedTheme");
  };

  return (
    <div className="min-h-screen">
      <ThemeSync />
      <div className="flex min-h-screen">
        <aside
          data-motion
          className={cx(
            "sticky top-0 hidden h-screen shrink-0 flex-col border-r border-[var(--hairline)] bg-[var(--cream)] md:flex",
            collapsed ? "w-[64px]" : "w-[300px]",
          )}
        >
          {collapsed ? (
            <div className="flex items-center justify-center border-b border-[var(--hairline)] px-4 py-5">
              <Scrybe size={32} expression="serene" />
            </div>
          ) : (
            <div className="flex items-center gap-2 border-b border-[var(--hairline)] px-3 py-2.5">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[var(--terracotta)] text-white">
                <MessageCircle size={15} />
              </div>
              <div>
                <div className="font-mono text-[12px] tracking-[0.22em]">COGNIFY</div>
                <div className="eyebrow text-[10px] text-[var(--ink-faint)]">ai assistant</div>
              </div>
              <button
                onClick={() => setSetting("sidebarCollapsed", !collapsed)}
                className="ml-auto flex h-6 w-6 items-center justify-center rounded text-[var(--ink-faint)] hover:text-[var(--ink)]"
              >
                <PanelLeftClose size={14} />
              </button>
            </div>
          )}
          <div className="flex-1 overflow-hidden">
            {collapsed ? (
              <div className="flex flex-col items-center gap-4 pt-6">
                <Scrybe size={40} expression="curious" />
                <span className="mono-label text-[10px] text-[var(--ink-faint)]">chat</span>
                <button
                  onClick={() => setSetting("sidebarCollapsed", false)}
                  className="flex items-center justify-center rounded-full border border-[var(--hairline)] p-1.5 text-[var(--ink-faint)] hover:text-[var(--ink)]"
                >
                  <PanelLeftOpen size={14} />
                </button>
              </div>
            ) : (
              <AIChat />
            )}
          </div>
        </aside>

        <div className="flex min-w-0 flex-1 flex-col">
          <header className="sticky top-0 z-40 flex items-center gap-3 border-b border-[var(--hairline)] bg-[var(--parchment)]/88 px-5 py-2.5 backdrop-blur-lg supports-[backdrop-filter]:bg-[var(--parchment)]/72">
            <Link href="/" className="font-mono text-[13px] tracking-[0.22em] md:hidden">
              COGNIFY
            </Link>
            <div className="hidden flex-1 items-center gap-2 md:flex">
              <span className="eyebrow text-[var(--ink-faint)]">
                {NAV.flatMap((g) => g.items).find((i) => i.href === pathname)?.note ?? "precision reading & writing"}
              </span>
            </div>
            <div className="flex flex-1 items-center justify-end gap-2">
              <button
                onClick={() => {
                  setPalette(true);
                  markStep("openedPalette");
                }}
                data-motion
                className="flex items-center gap-1.5 rounded-full border border-[var(--hairline)] px-2.5 py-1 text-[12px] text-[var(--ink-mute)] hover:border-[var(--terracotta)] hover:text-[var(--terracotta-ink)]"
              >
                <Command size={12} />
                <span className="hidden sm:inline">Command</span>
                <kbd className="font-mono text-[10px] text-[var(--ink-faint)]">⌘P</kbd>
              </button>
              <button
                onClick={cycleTheme}
                data-motion
                title={`Theme: ${THEME_LABEL[theme]} — ⌘J`}
                className="flex items-center gap-1.5 rounded-full border border-[var(--hairline)] px-2.5 py-1 text-[12px] text-[var(--ink-mute)] hover:border-[var(--terracotta)] hover:text-[var(--terracotta-ink)]"
              >
                {theme === "dark" ? <Moon size={12} /> : <Sun size={12} />}
                <span className="hidden sm:inline">{mounted ? THEME_LABEL[theme] : "Ivory"}</span>
              </button>

            </div>
          </header>

          <nav className="scroll-thin flex gap-1 overflow-x-auto border-b border-[var(--hairline)] bg-[var(--cream)]/30 px-4 py-2 md:hidden">
            {NAV.flatMap((g) => g.items).map((i) => (
              <Link
                key={i.href}
                href={i.href}
                className={cx(
                  "whitespace-nowrap rounded-full border px-3 py-1 text-[12px] transition-colors",
                  pathname === i.href
                    ? "border-[var(--terracotta)] bg-[var(--terracotta-soft)] text-[var(--terracotta-ink)]"
                    : "border-[var(--hairline)] text-[var(--ink-mute)] hover:border-[var(--ink-faint)] hover:text-[var(--ink)]",
                )}
              >
                {i.label}
              </Link>
            ))}
          </nav>

          <main className="flex-1 px-5 py-8 md:px-9 md:py-10">{children}</main>

          <footer className="border-t border-[var(--hairline)] bg-[var(--cream)]/50 px-5 py-6 md:px-9">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <span className="mono-label text-[var(--ink-faint)]">
                COGNIFY · built for the Congressional App Challenge · no signup, no backend, no analytics
              </span>
              <div className="flex gap-5">
                <Link href="/faq" className="text-[12px] text-[var(--ink-faint)] hover:text-[var(--terracotta-ink)]">
                  faq
                </Link>
                <Link href="/about" className="text-[12px] text-[var(--ink-faint)] hover:text-[var(--terracotta-ink)]">
                  about
                </Link>
                <button onClick={() => setShortcuts(true)} className="text-[12px] text-[var(--ink-faint)] hover:text-[var(--terracotta-ink)]">
                  shortcuts
                </button>
              </div>
            </div>
          </footer>
        </div>
      </div>

      <CommandPalette open={palette} onClose={() => setPalette(false)} />
      <ShortcutsOverlay open={shortcuts} onClose={() => setShortcuts(false)} />
      <OnboardingChecklist />
    </div>
  );
}
