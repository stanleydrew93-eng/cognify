"use client";
import { useEffect, useState } from "react";
import { RotateCcw } from "lucide-react";
import { DEFAULT_SETTINGS, PRESETS, useStore, type Theme } from "@/lib/store";
import { AUDIENCES, LEVELS, LANGUAGES, PERSONAS, TONES } from "@/lib/catalog";
import { STRATEGY_COPY } from "@/lib/locks";
import { Button, Card, Field, PageHeader, Pill, Select, SelectWithOther, Slider, Toggle, cx } from "@/components/ui";
import Scrybe from "@/components/Scrybe";
import type { LockStrategy } from "@/lib/types";

const THEMES: { id: Theme; label: string; note: string }[] = [
  { id: "light", label: "Ivory", note: "Parchment #faf9f5" },
  { id: "sepia", label: "Sepia", note: "Aged paper" },
  { id: "dark", label: "Olive-black", note: "#1a1916, never OLED" },
];

function Section({ n, title, children }: { n: string; title: string; children: React.ReactNode }) {
  return (
    <section className="border-b border-[var(--hairline)] py-7">
      <div className="mb-4">
        <span className="mono-label text-[var(--ink-faint)]">§{n}</span>
        <h2 className="display text-[1.6rem]">{title}</h2>
      </div>
      {children}
    </section>
  );
}

export default function SettingsPage() {
  const s = useStore((st) => st.settings);
  const set = useStore((st) => st.setSetting);
  const applyPreset = useStore((st) => st.applyPreset);
  const reset = useStore((st) => st.resetSettings);
  const defaults = useStore((st) => st.defaults);
  const setDefault = useStore((st) => st.setDefault);
  const clearSessions = useStore((st) => st.clearSessions);
  const clearHistory = useStore((st) => st.clearHistory);
  const clearVersions = useStore((st) => st.clearVersions);
  const resetOnboarding = useStore((st) => st.resetOnboarding);
  const markStep = useStore((st) => st.markStep);
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  if (!mounted) return null;

  return (
    <div className="mx-auto max-w-4xl">
      <PageHeader
        index="16"
        title="Settings"
        lede="Fifty-five controls and four presets. Everything is stored locally and applies instantly."
        right={
          <Button size="sm" variant="ghost" icon={<RotateCcw size={12} />} onClick={reset}>
            Reset all
          </Button>
        }
      />

      <Section n="01" title="Presets">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {PRESETS.map((p) => (
            <button key={p.id} onClick={() => applyPreset(p.id)} className="card p-4 text-left hover:border-[var(--terracotta)]" data-motion>
              <div className="display text-[1.2rem]">{p.label}</div>
              <p className="mt-1 text-[12.5px] text-[var(--ink-mute)]">{p.note}</p>
            </button>
          ))}
        </div>
      </Section>

      <Section n="02" title="Paper & type">
        <div className="grid gap-3 sm:grid-cols-3">
          {THEMES.map((t) => (
            <button
              key={t.id}
              data-motion
              onClick={() => {
                set("theme", t.id);
                markStep("changedTheme");
              }}
              className={cx(
                "card p-4 text-left",
                s.theme === t.id ? "border-[var(--terracotta)] bg-[var(--terracotta-soft)]" : "hover:border-[var(--ink-faint)]",
              )}
            >
              <div className="text-[14px]">{t.label}</div>
              <div className="mono-label text-[var(--ink-faint)]">{t.note}</div>
            </button>
          ))}
        </div>
        <div className="mt-4 grid gap-x-8 sm:grid-cols-2">
          <Slider label="Reader font size" value={s.fontScale} min={13} max={24} suffix="px" onChange={(v) => set("fontScale", v)} />
          <Slider label="Line height" value={s.lineHeight} min={1.3} max={2.2} step={0.05} onChange={(v) => set("lineHeight", v)} />
          <Slider label="Measure" value={s.measure} min={40} max={95} suffix="ch" onChange={(v) => set("measure", v)} />
          <Slider label="Paragraph spacing" value={s.paragraphSpacing} min={0.4} max={2} step={0.1} suffix="em" onChange={(v) => set("paragraphSpacing", v)} />
          <div className="py-2">
            <Field label="output typeface">
              <Select value={s.outputFont} onChange={(e) => set("outputFont", e.target.value as typeof s.outputFont)}>
                <option value="sans">Inter (sans)</option>
                <option value="serif">Cormorant Garamond (serif)</option>
                <option value="mono">JetBrains Mono</option>
              </Select>
            </Field>
          </div>
          <div>
            <Toggle checked={s.justify} onChange={(v) => set("justify", v)} label="Justify output" hint="Off by default — ragged right reads better" />
            <Toggle checked={s.hyphenate} onChange={(v) => set("hyphenate", v)} label="Hyphenate" hint="Only useful with justification" />
          </div>
        </div>
      </Section>

      <Section n="03" title="Reading aids">
        <div className="grid gap-x-8 sm:grid-cols-2">
          <Toggle checked={s.bionic} onChange={(v) => set("bionic", v)} label="Bionic reading" hint="Bold the leading fraction of each word" />
          <Slider label="Bionic strength" value={s.bionicStrength} min={0.2} max={0.7} step={0.05} onChange={(v) => set("bionicStrength", v)} />
          <Toggle checked={s.focusRuler} onChange={(v) => set("focusRuler", v)} label="Focus ruler" hint="Dim everything but the line under your cursor" />
          <Toggle checked={s.highlightLocks} onChange={(v) => set("highlightLocks", v)} label="Highlight locked entities" hint="Show what the engine is protecting" />
          <Toggle checked={s.showDiff} onChange={(v) => set("showDiff", v)} label="Word-level diff by default" hint="Announced through aria-live" />
          <Slider label="RSVP speed" value={s.rsvpWpm} min={150} max={900} step={10} suffix=" wpm" onChange={(v) => set("rsvpWpm", v)} />
          <Slider label="RSVP chunk" value={s.rsvpChunk} min={1} max={4} suffix=" words" onChange={(v) => set("rsvpChunk", v)} />
          <Slider label="Speech rate" value={s.ttsRate} min={0.5} max={2} step={0.1} suffix="×" onChange={(v) => set("ttsRate", v)} />
          <Slider label="Speech pitch" value={s.ttsPitch} min={0.5} max={2} step={0.1} onChange={(v) => set("ttsPitch", v)} />
        </div>
      </Section>

      <Section n="04" title="Engine defaults">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          <Field label="level">
            <Select value={defaults.grade} onChange={(e) => setDefault("grade", e.target.value)}>
              {LEVELS.map((g) => (
                <option key={g.id} value={g.id}>{g.label}</option>
              ))}
            </Select>
          </Field>
          <Field label="audience">
            <SelectWithOther
              value={defaults.audience}
              onChange={(v) => setDefault("audience", v)}
              options={AUDIENCES.map((a) => ({ id: a.id, label: a.label }))}
              placeholder="Type a custom audience…"
            />
          </Field>
          <Field label="language">
            <SelectWithOther
              value={defaults.language}
              onChange={(v) => setDefault("language", v)}
              options={LANGUAGES.map((l) => ({ id: l.id, label: l.label }))}
              placeholder="Type a custom language…"
            />
          </Field>
          <Field label="tone">
            <SelectWithOther
              value={defaults.tone}
              onChange={(v) => setDefault("tone", v)}
              options={TONES.map((t) => ({ id: t, label: t }))}
              placeholder="Type a custom tone…"
            />
          </Field>
          <Field label="persona">
            <SelectWithOther
              value={defaults.persona}
              onChange={(v) => setDefault("persona", v)}
              options={PERSONAS.map((p) => ({ id: p.id, label: p.label }))}
              placeholder="Type a custom persona…"
            />
          </Field>
          <Field label="streaming">
            <div className="pt-1">
              <Toggle checked={s.streaming} onChange={(v) => set("streaming", v)} label="Stream tokens (SSE)" />
            </div>
          </Field>
        </div>
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <span className="mono-label text-[var(--ink-faint)]">default lock</span>
          {(["strict", "balanced", "relaxed"] as LockStrategy[]).map((k) => (
            <Pill key={k} active={defaults.lock === k} onClick={() => setDefault("lock", k)} title={STRATEGY_COPY[k].body}>
              {STRATEGY_COPY[k].title}
            </Pill>
          ))}
        </div>
        <div className="mt-3">
          <Field label="standing custom instructions">
            <textarea
              rows={2}
              value={defaults.instructions}
              onChange={(e) => setDefault("instructions", e.target.value)}
              className="ctl w-full resize-y px-2.5 py-2 text-[13.5px] outline-none"
            />
          </Field>
        </div>
      </Section>

      <Section n="05" title="AI extras">
        <div className="grid gap-x-8 sm:grid-cols-2">
          <Toggle checked={s.autoTakeaways} onChange={(v) => set("autoTakeaways", v)} label="Suggest key takeaways" hint="Offer after each run" />
          <Toggle checked={s.autoQuestions} onChange={(v) => set("autoQuestions", v)} label="Suggest follow-up questions" />
          <Toggle checked={s.autoTitle} onChange={(v) => set("autoTitle", v)} label="Generate a smart title" />
          <Toggle checked={s.showWarnings} onChange={(v) => set("showWarnings", v)} label="Show lock warnings" hint="Never hide an integrity failure" />
        </div>
      </Section>

      <Section n="06" title="Scrybe">
        <div className="flex flex-wrap items-center gap-8">
          <Scrybe size={90} expression={s.scrybeIdle ? "delighted" : "serene"} />
          <div className="min-w-[260px] flex-1">
            <Toggle checked={s.showScrybe} onChange={(v) => set("showScrybe", v)} label="Show the companion strip" />
            <Toggle checked={s.scrybeIdle} onChange={(v) => set("scrybeIdle", v)} label="Idle animations" hint="23 distinct loops; disabled by prefers-reduced-motion regardless" />
            <Toggle checked={s.scrybeChatter} onChange={(v) => set("scrybeChatter", v)} label="Commentary line" />
          </div>
        </div>
      </Section>

      <Section n="07" title="Interface">
        <div className="grid gap-x-8 sm:grid-cols-2">
          <Toggle checked={s.sidebarCollapsed} onChange={(v) => set("sidebarCollapsed", v)} label="Collapse sidebar" />
          <Toggle checked={s.showStats} onChange={(v) => set("showStats", v)} label="Show the stats bar" />
          <Toggle checked={s.showOnboarding} onChange={(v) => set("showOnboarding", v)} label="Show onboarding checklist" />
          <Toggle checked={s.confirmClear} onChange={(v) => set("confirmClear", v)} label="Confirm destructive actions" />
        </div>
        <Button size="sm" className="mt-3" onClick={resetOnboarding}>
          Restart onboarding
        </Button>
      </Section>

      <Section n="08" title="Data">
        <div className="grid gap-x-8 sm:grid-cols-2">
          <Toggle checked={s.autoSaveSessions} onChange={(v) => set("autoSaveSessions", v)} label="Auto-save sessions" />
          <Toggle checked={s.keepHistory} onChange={(v) => set("keepHistory", v)} label="Keep run history" />
          <Slider label="History limit" value={s.historyLimit} min={20} max={500} step={10} suffix=" runs" onChange={(v) => set("historyLimit", v)} />
        </div>
        <Card className="mt-4">
          <p className="text-[13px] text-[var(--ink-soft)]">
            COGNIFY has no backend for your writing. Everything lives in <code className="font-mono text-[12px]">localStorage</code> under{" "}
            <code className="font-mono text-[12px]">cognify-store-v4</code>.
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            <Button size="sm" onClick={() => (!s.confirmClear || confirm("Clear all sessions?")) && clearSessions()}>
              Clear sessions
            </Button>
            <Button size="sm" onClick={() => (!s.confirmClear || confirm("Clear run history?")) && clearHistory()}>
              Clear history
            </Button>
            <Button size="sm" onClick={() => (!s.confirmClear || confirm("Clear stored versions?")) && clearVersions()}>
              Clear versions
            </Button>
            <Button
              size="sm"
              variant="ghost"
              onClick={() => {
                if (!s.confirmClear || confirm("Erase everything COGNIFY stored in this browser?")) {
                  localStorage.removeItem("cognify-store-v4");
                  location.reload();
                }
              }}
            >
              Erase everything
            </Button>
          </div>
        </Card>
        <p className="mt-3 font-mono text-[11px] text-[var(--ink-faint)]">
          defaults differ from factory in{" "}
          {Object.keys(DEFAULT_SETTINGS).filter((k) => s[k as keyof typeof s] !== DEFAULT_SETTINGS[k as keyof typeof DEFAULT_SETTINGS]).length}{" "}
          of {Object.keys(DEFAULT_SETTINGS).length} settings
        </p>
      </Section>
    </div>
  );
}
