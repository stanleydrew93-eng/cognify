"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import { Command, PanelLeftClose, PanelLeftOpen, Moon, Sun, BookOpenText, X, HelpCircle } from "lucide-react";
import { NAV } from "./nav";
import Scrybe from "./Scrybe";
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
  const [helpOpen, setHelpOpen] = useState(false);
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
            collapsed ? "w-[64px]" : "w-[240px]",
          )}
        >
          <Link href="/" className="flex items-center gap-2.5 px-4 py-5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[var(--terracotta)] text-white">
              <BookOpenText size={15} />
            </div>
            {!collapsed ? (
              <div>
                <div className="font-mono text-[13px] tracking-[0.22em]">COGNIFY</div>
                <div className="eyebrow text-[var(--ink-faint)]">reading instrument</div>
              </div>
            ) : null}
          </Link>
          <nav className="scroll-thin flex-1 overflow-y-auto px-2 pb-4">
            {NAV.map((group) => (
              <div key={group.label} className="mb-4">
                {!collapsed ? <div className="mono-label px-2 py-1.5 text-[var(--ink-faint)]">{group.label}</div> : null}
                {group.items.map((item) => {
                  const active = pathname === item.href;
                  const Icon = item.icon;
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      title={collapsed ? item.label : item.note}
                      data-motion
                      className={cx(
                        "group relative flex items-center gap-2.5 rounded-[8px] px-2.5 py-2 text-[13.5px] transition-all",
                        active
                          ? "bg-[var(--parchment-raised)] text-[var(--ink)] font-medium shadow-sm"
                          : "text-[var(--ink-mute)] hover:bg-[var(--parchment-raised)]/60 hover:text-[var(--ink)]",
                      )}
                    >
                      {active ? (
                        <span className="absolute left-0 top-1/2 h-4 w-[2px] -translate-y-1/2 rounded-full bg-[var(--terracotta)]" />
                      ) : null}
                      <Icon size={15} className={cx("shrink-0", active && "text-[var(--terracotta)]")} />
                      {!collapsed ? <span className="truncate">{item.label}</span> : null}
                    </Link>
                  );
                })}
              </div>
            ))}
          </nav>
          <button
            onClick={() => setSetting("sidebarCollapsed", !collapsed)}
            className="flex items-center gap-2 border-t border-[var(--hairline)] px-4 py-3 text-[var(--ink-faint)] hover:text-[var(--ink)]"
          >
            {collapsed ? <PanelLeftOpen size={15} /> : <PanelLeftClose size={15} />}
            {!collapsed ? <span className="mono-label">collapse</span> : null}
          </button>
        </aside>

        <div className={cx("flex min-w-0 flex-1 flex-col", helpOpen && "max-w-[calc(100%-320px)]")}>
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
              <button
                onClick={() => setHelpOpen((v) => !v)}
                data-motion
                title="Scrybe help"
                className="flex items-center gap-1.5 rounded-full border border-[var(--hairline)] px-2.5 py-1 text-[12px] text-[var(--ink-mute)] hover:border-[var(--terracotta)] hover:text-[var(--terracotta-ink)]"
              >
                <HelpCircle size={12} />
                <span className="hidden sm:inline">Help</span>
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

      {helpOpen ? (
        <aside className="fixed right-0 top-0 z-50 h-full w-[320px] border-l border-[var(--hairline)] bg-[var(--parchment-raised)] shadow-lg">
          <div className="flex items-center justify-between border-b border-[var(--hairline)] px-4 py-3">
            <span className="mono-label text-[var(--ink-faint)]">Scrybe help</span>
            <button onClick={() => setHelpOpen(false)} aria-label="Close help">
              <X size={14} className="text-[var(--ink-mute)] hover:text-[var(--ink)]" />
            </button>
          </div>
          <div className="scroll-thin h-[calc(100%-52px)] overflow-y-auto p-4">
            <div className="flex flex-col items-center gap-3 text-center">
              <Scrybe size={100} expression="curious" />
              <p className="text-[13px] text-[var(--ink-soft)]">
                I&apos;m Scrybe, your reading companion. Need help using COGNIFY?
              </p>
            </div>
            <div className="mt-6 space-y-4">
              <div className="card p-3">
                <div className="mono-label text-[var(--terracotta-ink)]">How to adapt text</div>
                <p className="mt-1 text-[12.5px] text-[var(--ink-mute)]">Paste your source in the left panel, pick a level (1–10), and press ⌘↵. The output appears on the right with full lock protection.</p>
              </div>
              <div className="card p-3">
                <div className="mono-label text-[var(--terracotta-ink)]">What are levels?</div>
                <p className="mt-1 text-[12.5px] text-[var(--ink-mute)]">Level 1 (Early Reader) is the simplest — one idea per sentence, basic words. Level 10 (Maximum Density) is the most compressed academic register.</p>
              </div>
              <div className="card p-3">
                <div className="mono-label text-[var(--terracotta-ink)]">Five modes</div>
                <p className="mt-1 text-[12.5px] text-[var(--ink-mute)]">Adapt (re-level), Summarize (compress), Expand (scaffold), Translate (cross languages), Ask (source-grounded Q&A).</p>
              </div>
              <div className="card p-3">
                <div className="mono-label text-[var(--terracotta-ink)]">Key shortcuts</div>
                <div className="mt-1 space-y-1 text-[12px] text-[var(--ink-mute)]">
                  <p><kbd className="rounded border border-[var(--hairline)] px-1 font-mono">⌘P</kbd> Command palette</p>
                  <p><kbd className="rounded border border-[var(--hairline)] px-1 font-mono">⌘↵</kbd> Run adaptation</p>
                  <p><kbd className="rounded border border-[var(--hairline)] px-1 font-mono">⌘J</kbd> Cycle theme</p>
                  <p><kbd className="rounded border border-[var(--hairline)] px-1 font-mono">⌘B</kbd> Bionic reading</p>
                </div>
              </div>
              <div className="card p-3">
                <div className="mono-label text-[var(--terracotta-ink)]">Locks</div>
                <p className="mt-1 text-[12.5px] text-[var(--ink-mute)]">Proper nouns, numbers, dates, URLs, citations, and math are detected before any rewrite and verified after. Nothing gets lost.</p>
              </div>
              <div className="card p-3">
                <div className="mono-label text-[var(--terracotta-ink)]">Need more?</div>
                <p className="mt-1 text-[12.5px] text-[var(--ink-mute)]">Check the <Link href="/faq" className="text-[var(--terracotta-ink)] underline">FAQ</Link> or visit <Link href="/about" className="text-[var(--terracotta-ink)] underline">About</Link> for the full story.</p>
              </div>
            </div>
          </div>
        </aside>
      ) : null}
      <CommandPalette open={palette} onClose={() => setPalette(false)} />
      <ShortcutsOverlay open={shortcuts} onClose={() => setShortcuts(false)} />
      <OnboardingChecklist />
    </div>
  );
}
