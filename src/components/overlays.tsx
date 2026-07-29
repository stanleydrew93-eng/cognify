"use client";
import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Check, Command, X } from "lucide-react";
import { useStore, ONBOARDING_STEPS, type Theme } from "@/lib/store";
import { NAV } from "./nav";
import { SHORTCUTS, PROMPTS } from "@/lib/catalog";
import Scrybe from "./Scrybe";
import { Button, cx } from "./ui";

const THEMES: Theme[] = ["light", "sepia", "dark"];

export function useGlobalHotkeys() {
  const [palette, setPalette] = useState(false);
  const [shortcuts, setShortcuts] = useState(false);
  const [focus, setFocus] = useState(false);
  const settings = useStore((s) => s.settings);
  const setSetting = useStore((s) => s.setSetting);
  const markStep = useStore((s) => s.markStep);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const mod = e.metaKey || e.ctrlKey;
      const target = e.target as HTMLElement | null;
      const typing = !!target && /^(INPUT|TEXTAREA)$/.test(target.tagName);
      if (mod && e.key.toLowerCase() === "p") {
        e.preventDefault();
        setPalette((v) => !v);
        markStep("openedPalette");
      } else if (mod && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setFocus((v) => !v);
      } else if ((mod && e.key === "/") || (!typing && e.key === "?")) {
        e.preventDefault();
        setShortcuts((v) => !v);
      } else if (mod && e.key.toLowerCase() === "j") {
        e.preventDefault();
        const next = THEMES[(THEMES.indexOf(settings.theme) + 1) % THEMES.length];
        setSetting("theme", next);
        markStep("changedTheme");
      } else if (e.key === "Escape") {
        setPalette(false);
        setShortcuts(false);
        setFocus(false);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [settings.theme, setSetting, markStep]);

  return { palette, setPalette, shortcuts, setShortcuts, focus, setFocus };
}

export function CommandPalette({ open, onClose }: { open: boolean; onClose: () => void }) {
  const router = useRouter();
  const [q, setQ] = useState("");
  const setSetting = useStore((s) => s.setSetting);
  const theme = useStore((s) => s.settings.theme);

  const items = useMemo(() => {
    const routes = NAV.flatMap((g) =>
      g.items.map((i) => ({ id: i.href, label: i.label, group: g.label, run: () => router.push(i.href) })),
    );
    const themes = THEMES.map((t) => ({
      id: `theme-${t}`,
      label: `Theme: ${t}`,
      group: "Appearance",
      run: () => setSetting("theme", t),
    }));
    const prompts = PROMPTS.slice(0, 43).map((p) => ({
      id: p.id,
      label: `Prompt: ${p.title}`,
      group: p.category,
      run: () => router.push(`/prompts?p=${p.id}`),
    }));
    return [...routes, ...themes, ...prompts];
  }, [router, setSetting]);

  const filtered = q
    ? items.filter((i) => (i.label + i.group).toLowerCase().includes(q.toLowerCase())).slice(0, 24)
    : items.slice(0, 14);

  useEffect(() => {
    if (open) setQ("");
  }, [open]);

  if (!open) return null;
  return (
    <div className="fixed inset-0 z-[90] flex items-start justify-center bg-[var(--ink)]/25 pt-[12vh]" onClick={onClose}>
      <div
        className="card fade-up w-full max-w-xl overflow-hidden p-0"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-2 border-b border-[var(--hairline)] px-4 py-3">
          <Command size={14} className="text-[var(--ink-faint)]" />
          <input
            autoFocus
            value={q}
            onChange={(e) => setQ(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && filtered[0]) {
                filtered[0].run();
                onClose();
              }
            }}
            placeholder="Jump to a route, a prompt, a theme…"
            className="w-full bg-transparent text-[14px] outline-none placeholder:text-[var(--ink-faint)]"
          />
          <span className="mono-label text-[var(--ink-faint)]">esc</span>
        </div>
        <div className="scroll-thin max-h-[52vh] overflow-y-auto py-1">
          {filtered.map((i) => (
            <button
              key={i.id}
              onClick={() => {
                i.run();
                onClose();
              }}
              className="flex w-full items-center justify-between px-4 py-2 text-left text-[13.5px] hover:bg-[var(--cream)]"
            >
              <span>{i.label}</span>
              <span className="mono-label text-[var(--ink-faint)]">{i.group}</span>
            </button>
          ))}
          {!filtered.length ? (
            <div className="px-4 py-6 text-center text-[13px] text-[var(--ink-faint)]">Nothing matches “{q}”.</div>
          ) : null}
        </div>
        <div className="flex items-center justify-between border-t border-[var(--hairline)] px-4 py-2">
          <span className="mono-label text-[var(--ink-faint)]">command palette · ⌘P</span>
          <span className="mono-label text-[var(--ink-faint)]">theme: {theme}</span>
        </div>
      </div>
    </div>
  );
}

export function ShortcutsOverlay({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [mac, setMac] = useState(true);
  useEffect(() => {
    setMac(/Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent));
  }, []);
  if (!open) return null;
  const groups = Array.from(new Set(SHORTCUTS.map((s) => s.group)));
  return (
    <div className="fixed inset-0 z-[90] flex items-center justify-center bg-[var(--ink)]/25 p-6" onClick={onClose}>
      <div className="card fade-up w-full max-w-lg p-6" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-start justify-between">
          <div>
            <div className="eyebrow">keyboard</div>
            <h2 className="display mt-1 text-[1.6rem]">Every key that matters</h2>
          </div>
          <button onClick={onClose} aria-label="Close" className="text-[var(--ink-mute)] hover:text-[var(--ink)]">
            <X size={16} />
          </button>
        </div>
        <div className="mt-5 space-y-5">
          {groups.map((g) => (
            <div key={g}>
              <div className="mono-label mb-2 text-[var(--ink-faint)]">{g}</div>
              <div className="space-y-1">
                {SHORTCUTS.filter((s) => s.group === g).map((s) => (
                  <div key={s.keys + s.label} className="flex items-center justify-between text-[13.5px]">
                    <span className="text-[var(--ink-soft)]">{s.label}</span>
                    <kbd className="rounded-[4px] border border-[var(--hairline)] bg-[var(--cream)] px-1.5 py-0.5 font-mono text-[11px]">
                      {s.keys.replace("mod", mac ? "⌘" : "Ctrl")}
                    </kbd>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export function ObsidianFocus({ open, onClose }: { open: boolean; onClose: () => void }) {
  const versions = useStore((s) => s.versions);
  const latest = versions[0];
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-[85] overflow-y-auto bg-[var(--parchment)]">
      <div className="mx-auto max-w-[62ch] px-6 py-20">
        <div className="mb-8 flex items-center justify-between">
          <div className="eyebrow">obsidian focus · ⌘K to exit</div>
          <button onClick={onClose} className="text-[var(--ink-mute)] hover:text-[var(--ink)]" aria-label="Exit focus">
            <X size={16} />
          </button>
        </div>
        {latest ? (
          <article className="prose-read whitespace-pre-wrap text-[19px] leading-[1.85] font-[var(--font-serif)]">
            {latest.output}
          </article>
        ) : (
          <p className="text-[var(--ink-mute)]">
            Nothing adapted yet. Run something in the workspace and it will appear here, alone, with nothing else on the page.
          </p>
        )}
      </div>
    </div>
  );
}

export function OnboardingChecklist() {
  const onboarding = useStore((s) => s.onboarding);
  const markStep = useStore((s) => s.markStep);
  const show = useStore((s) => s.settings.showOnboarding);
  const [mounted, setMounted] = useState(false);
  const [min, setMin] = useState(false);
  useEffect(() => {
    setMounted(true);
    const t = setTimeout(() => markStep("visited"), 1200);
    return () => clearTimeout(t);
  }, [markStep]);

  const done = ONBOARDING_STEPS.filter((s) => onboarding[s.key]).length;
  const total = ONBOARDING_STEPS.length;
  const next = ONBOARDING_STEPS.find((s) => !onboarding[s.key]);

  useEffect(() => {
    if (done === total && !onboarding.dismissed) {
      const t = setTimeout(() => markStep("dismissed"), 2600);
      return () => clearTimeout(t);
    }
  }, [done, total, onboarding.dismissed, markStep]);

  if (!mounted || !show || onboarding.dismissed) return null;
  const pct = done / total;
  const R = 13;
  const C = 2 * Math.PI * R;

  return (
    <div className="fixed bottom-5 right-5 z-[70] w-[302px]">
      <div className="card fade-up overflow-hidden p-0">
        <div className="flex items-center gap-3 border-b border-[var(--hairline)] px-4 py-3">
          <svg width="32" height="32" viewBox="0 0 32 32" aria-hidden>
            <circle cx="16" cy="16" r={R} fill="none" stroke="var(--hairline)" strokeWidth="3" />
            <circle
              cx="16"
              cy="16"
              r={R}
              fill="none"
              stroke="var(--terracotta)"
              strokeWidth="3"
              strokeLinecap="round"
              strokeDasharray={C}
              strokeDashoffset={C * (1 - pct)}
              transform="rotate(-90 16 16)"
              style={{ transition: "stroke-dashoffset 200ms cubic-bezier(0.4,0,0.2,1)" }}
            />
          </svg>
          <div className="flex-1">
            <div className="mono-label text-[var(--ink-faint)]">getting started</div>
            <div className="text-[13px]">
              {done} of {total} complete
            </div>
          </div>
          <button className="text-[var(--ink-faint)] hover:text-[var(--ink)]" onClick={() => setMin((m) => !m)}>
            <span className="mono-label">{min ? "open" : "hide"}</span>
          </button>
          <button className="text-[var(--ink-faint)] hover:text-[var(--ink)]" onClick={() => markStep("dismissed")} aria-label="Dismiss">
            <X size={14} />
          </button>
        </div>
        {!min ? (
          <>
            <ul className="max-h-[220px] overflow-y-auto scroll-thin px-4 py-3">
              {ONBOARDING_STEPS.map((s) => {
                const complete = onboarding[s.key];
                return (
                  <li key={s.key} className="flex items-start gap-2.5 py-1.5">
                    <span
                      data-motion
                      className={cx(
                        "mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full border",
                        complete
                          ? "border-[var(--terracotta)] bg-[var(--terracotta)] text-white"
                          : "border-[var(--hairline)]",
                      )}
                    >
                      {complete ? <Check size={10} strokeWidth={3} /> : null}
                    </span>
                    <span className={cx("text-[12.5px]", complete && "text-[var(--ink-faint)] line-through")}>
                      {s.title}
                    </span>
                  </li>
                );
              })}
            </ul>
            <div className="flex items-center gap-3 border-t border-[var(--hairline)] bg-[var(--cream)] px-4 py-3">
              <Scrybe size={44} expression={next?.expression ?? "triumphant"} />
              <div className="flex-1">
                <p className="text-[12px] text-[var(--ink-soft)]">{next ? next.body : "All seven. You know the instrument."}</p>
                {next ? (
                  <Link href={next.href} className="mt-1 inline-block text-[12px] text-[var(--terracotta-ink)] underline underline-offset-2">
                    {next.cta}
                  </Link>
                ) : null}
              </div>
            </div>
          </>
        ) : null}
      </div>
    </div>
  );
}

export function ThemeSync() {
  const theme = useStore((s) => s.settings.theme);
  const scale = useStore((s) => s.settings.fontScale);
  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
    document.documentElement.style.colorScheme = theme === "dark" ? "dark" : "light";
  }, [theme]);
  useEffect(() => {
    document.documentElement.style.setProperty("--reader-size", `${scale}px`);
  }, [scale]);
  return null;
}
