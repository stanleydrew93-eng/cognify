"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import { Command, PanelLeftClose, PanelLeftOpen, Moon, Sun, BookOpenText } from "lucide-react";
import { NAV } from "./nav";
import { useStore, type Theme } from "@/lib/store";
import {
  CommandPalette, ObsidianFocus, OnboardingChecklist, ShortcutsOverlay, ThemeSync, useGlobalHotkeys,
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
  const { palette, setPalette, shortcuts, setShortcuts, focus, setFocus } = useGlobalHotkeys();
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
            collapsed ? "w-[64px]" : "w-[236px]",
          )}
        >
          <div className="flex items-center gap-2 px-4 py-5">
            <BookOpenText size={17} className="text-[var(--terracotta)] shrink-0" />
            {!collapsed ? (
              <div>
                <div className="font-mono text-[13px] tracking-[0.22em]">COGNIFY</div>
                <div className="mono-label text-[var(--ink-faint)]">reading instrument</div>
              </div>
            ) : null}
          </div>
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
                        "group relative flex items-center gap-2.5 rounded-[6px] px-2 py-1.5 text-[13.5px]",
                        active
                          ? "bg-[var(--parchment-raised)] text-[var(--ink)]"
                          : "text-[var(--ink-mute)] hover:bg-[var(--parchment-raised)] hover:text-[var(--ink)]",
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

        <div className="flex min-w-0 flex-1 flex-col">
          <header className="sticky top-0 z-40 flex items-center gap-3 border-b border-[var(--hairline)] bg-[var(--parchment)]/92 px-5 py-2.5 backdrop-blur">
            <Link href="/" className="font-mono text-[12px] tracking-[0.2em] md:hidden">
              COGNIFY
            </Link>
            <div className="hidden flex-1 items-center gap-2 md:flex">
              <span className="mono-label text-[var(--ink-faint)]">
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

          <nav className="scroll-thin flex gap-1 overflow-x-auto border-b border-[var(--hairline)] px-4 py-2 md:hidden">
            {NAV.flatMap((g) => g.items).map((i) => (
              <Link
                key={i.href}
                href={i.href}
                className={cx(
                  "whitespace-nowrap rounded-full border px-2.5 py-1 text-[12px]",
                  pathname === i.href
                    ? "border-[var(--terracotta)] text-[var(--terracotta-ink)]"
                    : "border-[var(--hairline)] text-[var(--ink-mute)]",
                )}
              >
                {i.label}
              </Link>
            ))}
          </nav>

          <main className="flex-1 px-5 py-8 md:px-9 md:py-10">{children}</main>

          <footer className="border-t border-[var(--hairline)] px-5 py-6 md:px-9">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <span className="mono-label text-[var(--ink-faint)]">
                COGNIFY · built for the Congressional App Challenge · no signup, no backend, no analytics
              </span>
              <div className="flex gap-4">
                <Link href="/faq" className="mono-label text-[var(--ink-faint)] hover:text-[var(--terracotta-ink)]">
                  faq
                </Link>
                <Link href="/about" className="mono-label text-[var(--ink-faint)] hover:text-[var(--terracotta-ink)]">
                  about
                </Link>
                <button onClick={() => setShortcuts(true)} className="mono-label text-[var(--ink-faint)] hover:text-[var(--terracotta-ink)]">
                  shortcuts
                </button>
              </div>
            </div>
          </footer>
        </div>
      </div>

      <CommandPalette open={palette} onClose={() => setPalette(false)} />
      <ShortcutsOverlay open={shortcuts} onClose={() => setShortcuts(false)} />
      <ObsidianFocus open={focus} onClose={() => setFocus(false)} />
      <OnboardingChecklist />
    </div>
  );
}
