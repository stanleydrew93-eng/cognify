"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowRight, Lock } from "lucide-react";
import { MODES, SAMPLES } from "@/lib/catalog";
import { detectEntities, LABEL } from "@/lib/locks";
import { useStore } from "@/lib/store";
import { readability } from "@/lib/text";
import Scrybe from "@/components/Scrybe";
import { Button, Card, Eyebrow, Stat } from "@/components/ui";

const DEMO = SAMPLES[0].text;

export default function HomePage() {
  const history = useStore((s) => s.history);
  const sessions = useStore((s) => s.sessions);
  const lastExpression = useStore((s) => s.lastExpression);
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  const ents = detectEntities(DEMO);
  const r = readability(DEMO);
  const runs = mounted ? history.length : 0;
  const avgIntegrity = mounted && history.length
    ? Math.round(history.reduce((a, h) => a + h.integrity, 0) / history.length)
    : 100;
  const wordsProcessed = mounted ? history.reduce((a, h) => a + h.inWords, 0) : 0;

  return (
    <div className="mx-auto max-w-6xl">
      <section className="grid items-center gap-10 border-b border-[var(--hairline)] pb-12 lg:grid-cols-[1.35fr_1fr]">
        <div>
          <Eyebrow>§01 — the instrument</Eyebrow>
          <h1 className="display mt-3 text-[clamp(2.6rem,7vw,5rem)]">
            Make hard text
            <br />
            readable. Change
            <br />
            <span className="text-[var(--terracotta)]">nothing that matters.</span>
          </h1>
          <p className="mt-6 max-w-xl text-[16px] text-[var(--ink-soft)]">
            COGNIFY re-levels dense writing to any reading grade while structurally locking every proper noun,
            number, date, URL, citation marker and math expression. Simplification should never cost you a fact.
          </p>
          <div className="mt-7 flex flex-wrap gap-2.5">
            <Link href="/adapt">
              <Button variant="primary" icon={<ArrowRight size={14} />}>
                Open the workspace
              </Button>
            </Link>
            <Link href="/playground">
              <Button>All five modes</Button>
            </Link>
            <Link href="/about">
              <Button variant="ghost">Why it exists</Button>
            </Link>
          </div>
          <div className="mt-8 flex flex-wrap gap-x-10 gap-y-4 border-t border-[var(--hairline)] pt-6">
            <Stat label="runs on this device" value={runs} note="local only" />
            <Stat label="lock integrity" value={`${avgIntegrity}%`} note="average across runs" />
            <Stat label="words processed" value={wordsProcessed.toLocaleString()} note="never leaves your browser" />
            <Stat label="sessions saved" value={mounted ? sessions.length : 0} note="localStorage" />
          </div>
        </div>

        <div className="card relative p-6">
          <div className="flex items-start gap-4">
            <Scrybe size={112} expression={mounted ? lastExpression : "focused"} />
            <div>
              <div className="mono-label text-[var(--ink-faint)]">scrybe · your companion</div>
              <p className="mt-1.5 text-[13.5px] text-[var(--ink-soft)]">
                Fifty distinct expressions, twenty-three idle animations, and an opinion about your prose. The model
                picks its own face from the output — it is never neutral by accident.
              </p>
              <Link href="/expressions" className="mono-label mt-2 inline-block text-[var(--terracotta-ink)]">
                see all fifty →
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="border-b border-[var(--hairline)] py-12">
        <Eyebrow>§02 — the lock engine</Eyebrow>
        <h2 className="display mt-2 text-[2rem]">Six things that never move</h2>
        <div className="mt-6 grid gap-5 lg:grid-cols-[1fr_360px]">
          <div className="card p-5">
            <div className="mono-label mb-2 flex items-center gap-1.5 text-[var(--lock)]">
              <Lock size={11} /> live detection on a federal rule
            </div>
            <p className="text-[14px] leading-[1.75]">
              {(() => {
                const out: React.ReactNode[] = [];
                let cursor = 0;
                ents.slice(0, 40).forEach((e, i) => {
                  out.push(<span key={`t${i}`}>{DEMO.slice(cursor, e.start)}</span>);
                  out.push(
                    <mark key={`m${i}`} className="lock-chip" title={LABEL[e.type]}>
                      {e.value}
                    </mark>,
                  );
                  cursor = e.end;
                });
                out.push(<span key="tail">{DEMO.slice(cursor)}</span>);
                return out;
              })()}
            </p>
          </div>
          <div className="space-y-3">
            <Card>
              <div className="mono-label text-[var(--ink-faint)]">detected in this passage</div>
              <ul className="mt-2 space-y-1 text-[13px]">
                {Object.entries(
                  ents.reduce<Record<string, number>>((a, e) => ({ ...a, [e.type]: (a[e.type] ?? 0) + 1 }), {}),
                ).map(([k, v]) => (
                  <li key={k} className="flex justify-between">
                    <span className="text-[var(--ink-soft)]">{LABEL[k as keyof typeof LABEL]}</span>
                    <span className="font-mono text-[var(--lock)]">{v}</span>
                  </li>
                ))}
              </ul>
            </Card>
            <Card>
              <div className="mono-label text-[var(--ink-faint)]">source readability</div>
              <div className="mt-2 grid grid-cols-2 gap-3 text-[13px]">
                <div className="flex justify-between"><span>grade</span><span className="font-mono">{r.fleschKincaid}</span></div>
                <div className="flex justify-between"><span>ease</span><span className="font-mono">{r.fleschEase}</span></div>
                <div className="flex justify-between"><span>w/sentence</span><span className="font-mono">{r.avgSentence}</span></div>
                <div className="flex justify-between"><span>hard words</span><span className="font-mono">{r.hardWordPct}%</span></div>
              </div>
            </Card>
          </div>
        </div>
      </section>

      <section className="border-b border-[var(--hairline)] py-12">
        <Eyebrow>§03 — five ways to work</Eyebrow>
        <h2 className="display mt-2 text-[2rem]">One surface, five instruments</h2>
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {MODES.map((m) => (
            <Link key={m.id} href={m.route} className="card group p-5 hover:border-[var(--terracotta)]" data-motion>
              <div className="flex items-start justify-between">
                <div>
                  <div className="mono-label text-[var(--ink-faint)]">{m.id}</div>
                  <div className="display mt-1 text-[1.5rem]">{m.label}</div>
                </div>
                <Scrybe size={54} expression={m.expression} />
              </div>
              <p className="mt-2 text-[13px] text-[var(--ink-mute)]">{m.blurb}</p>
              <span className="mono-label mt-3 inline-block text-[var(--terracotta-ink)] opacity-0 group-hover:opacity-100">
                open →
              </span>
            </Link>
          ))}
          <Link href="/explain-code" className="card group p-5 hover:border-[var(--terracotta)]" data-motion>
            <div className="mono-label text-[var(--ink-faint)]">bonus</div>
            <div className="display mt-1 text-[1.5rem]">Explain code</div>
            <p className="mt-2 text-[13px] text-[var(--ink-mute)]">
              Streaming markdown walkthroughs. Identifiers are locked like proper nouns.
            </p>
          </Link>
        </div>
      </section>

      <section className="py-12">
        <Eyebrow>§04 — recent</Eyebrow>
        <h2 className="display mt-2 text-[2rem]">What you did last</h2>
        {mounted && history.length ? (
          <div className="mt-5 divide-y divide-[var(--hairline)] card p-0">
            {history.slice(0, 6).map((h) => (
              <div key={h.id} className="flex flex-wrap items-center gap-3 px-4 py-3 text-[13px]">
                <span className="mono-label w-20 text-[var(--terracotta-ink)]">{h.mode}</span>
                <span className="min-w-0 flex-1 truncate text-[var(--ink-soft)]">{h.preview}</span>
                <span className="font-mono text-[11px] text-[var(--ink-faint)]">
                  {h.inWords}w → {h.outWords}w · {h.integrity}% locks
                </span>
              </div>
            ))}
          </div>
        ) : (
          <p className="mt-4 text-[14px] text-[var(--ink-mute)]">
            Nothing yet. Everything you run is stored only in this browser — clear site data and it is genuinely gone.
          </p>
        )}
      </section>
    </div>
  );
}
