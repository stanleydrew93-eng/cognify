"use client";
import { useState } from "react";
import Link from "next/link";
import { Play, X } from "lucide-react";
import { PageHeader, Button, Card } from "@/components/ui";
import Scrybe from "@/components/Scrybe";
import { EXPRESSIONS } from "@/lib/expressions";
import { PROMPTS } from "@/lib/catalog";

const PRINCIPLES = [
  { n: "01", t: "Simplification must not cost a fact", b: "Every rewrite runs through a detector first and a verifier after. If a number disappears, you are told — never quietly corrected." },
  { n: "02", t: "Warm paper, never a screen glare", b: "Parchment #faf9f5, one terracotta accent, no gradients, no glow, no blue. Reading tools should look like paper, not dashboards." },
  { n: "03", t: "No signup, no backend, no analytics", b: "Your writing is often private — a diagnosis, a legal notice, a student's essay. It stays in your browser." },
  { n: "04", t: "Never dead-end", b: "Three tiers of fallback mean the instrument always answers, and always tells you which tier answered." },
  { n: "05", t: "Accessibility is not a setting", b: "Reduced motion, bionic text, focus ruler, RSVP, TTS, aria-live diffs, three themes that all meet contrast." },
];

export default function AboutPage() {
  const [video, setVideo] = useState(false);

  return (
    <div className="mx-auto max-w-4xl">
      <PageHeader
        index="19"
        title="Why COGNIFY exists"
        lede="Built for the Congressional App Challenge. The premise is narrow on purpose: people are asked to read documents written for someone else."
        right={
          <Button variant="primary" icon={<Play size={13} />} onClick={() => setVideo(true)}>
            Watch the demo
          </Button>
        }
      />

      <section className="prose-read max-w-none text-[15.5px] leading-[1.75] text-[var(--ink-soft)]">
        <p>
          A discharge note is written for a nurse. A bill section is written for a lawyer. A research abstract is
          written for a reviewer. The person who most needs to understand each of these documents is almost never the
          person it was written for.
        </p>
        <p>
          Existing tools will happily rewrite them — and just as happily round <strong>3,000 mg</strong> to
          &ldquo;about three grams&rdquo;, drop a citation marker, or replace a drug name with a friendlier synonym.
          For this class of document, that is not a simplification. It is an error with a calm voice.
        </p>
        <p>
          COGNIFY&rsquo;s answer is the lock engine. Before any rewrite, six classes of entity are detected and
          structurally shielded: proper nouns, numbers, dates, URLs, citation markers and math expressions. After the
          rewrite, every one is verified again, and any loss is reported as a warning with the exact token named.
        </p>
      </section>

      <div className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {PRINCIPLES.map((p) => (
          <Card key={p.n}>
            <span className="mono-label text-[var(--terracotta-ink)]">{p.n}</span>
            <h3 className="display mt-1 text-[1.2rem] leading-tight">{p.t}</h3>
            <p className="mt-1.5 text-[13px] text-[var(--ink-mute)]">{p.b}</p>
          </Card>
        ))}
      </div>

      <section className="mt-10 grid gap-6 border-t border-[var(--hairline)] pt-8 sm:grid-cols-2 lg:grid-cols-4">
        {[
          ["16", "routes"],
          [String(EXPRESSIONS.length), "Scrybe expressions"],
          [String(PROMPTS.length), "curated prompts"],
          ["6", "locked entity classes"],
        ].map(([v, l]) => (
          <div key={l}>
            <div className="display text-[2.4rem] leading-none">{v}</div>
            <div className="mono-label mt-1 text-[var(--ink-faint)]">{l}</div>
          </div>
        ))}
      </section>

      <section className="mt-10 flex flex-wrap items-center gap-6 border-t border-[var(--hairline)] pt-8">
        <Scrybe size={100} expression="grateful" />
        <div className="flex-1">
          <h3 className="display text-[1.5rem]">Built with</h3>
          <p className="mt-1 text-[13.5px] text-[var(--ink-mute)]">
            Next.js 16 (App Router) · TypeScript 5 strict · Tailwind CSS 4 · Zustand v5 persist · Gemini 2.5 Flash with a
            three-tier fallback · react-markdown · recharts · lucide-react · date-fns · Cormorant Garamond, Inter and
            JetBrains Mono.
          </p>
          <div className="mt-3 flex gap-2">
            <Link href="/adapt">
              <Button size="sm">Open the workspace</Button>
            </Link>
            <Link href="/faq">
              <Button size="sm" variant="ghost">
                Read the FAQ
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {video ? (
        <div className="fixed inset-0 z-[95] flex items-center justify-center bg-[var(--ink)]/45 p-6" onClick={() => setVideo(false)}>
          <div className="card w-full max-w-2xl overflow-hidden p-0" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between border-b border-[var(--hairline)] px-4 py-3">
              <span className="mono-label text-[var(--ink-faint)]">demo · 90 seconds</span>
              <button onClick={() => setVideo(false)} aria-label="Close">
                <X size={16} className="text-[var(--ink-mute)] hover:text-[var(--ink)]" />
              </button>
            </div>
            <div className="flex aspect-video flex-col items-center justify-center gap-3 bg-[var(--cream-deep)] text-center">
              <Scrybe size={120} expression="dazzled" />
              <p className="max-w-sm text-[13.5px] text-[var(--ink-soft)]">
                The demo reel ships with the submission build. Until then: paste a federal rule into Adapt, drop it to
                level 2 (Plain Language), and watch the locked tokens stay exactly where they were.
              </p>
              <Link href="/adapt">
                <Button size="sm" variant="primary">
                  Do it live instead
                </Button>
              </Link>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
