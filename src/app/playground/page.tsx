"use client";
import { useState } from "react";
import AdaptWorkspace from "@/components/AdaptWorkspace";
import { MODES } from "@/lib/catalog";
import type { Mode } from "@/lib/types";
import Scrybe from "@/components/Scrybe";
import { PageHeader, cx } from "@/components/ui";

export default function PlaygroundPage() {
  const [mode, setMode] = useState<Mode>("adapt");
  const meta = MODES.find((m) => m.id === mode)!;

  return (
    <div className="mx-auto max-w-6xl">
      <PageHeader
        index="04"
        title="Playground"
        lede="All five instruments on one surface. Switch modes without losing your source — the draft follows you."
        right={<Scrybe size={72} expression={meta.expression} />}
      />
      <div className="mb-5 flex flex-wrap gap-1 border-b border-[var(--hairline)]">
        {MODES.map((m) => (
          <button
            key={m.id}
            data-motion
            onClick={() => setMode(m.id)}
            className={cx(
              "relative px-4 py-2 text-[13.5px]",
              mode === m.id ? "text-[var(--ink)]" : "text-[var(--ink-mute)] hover:text-[var(--ink)]",
            )}
          >
            {m.label}
            {mode === m.id ? (
              <span className="absolute inset-x-2 -bottom-px h-[2px] rounded-full bg-[var(--terracotta)]" />
            ) : null}
          </button>
        ))}
      </div>
      <p className="mb-5 text-[13.5px] text-[var(--ink-mute)]">{meta.blurb}</p>
      <AdaptWorkspace key={mode} mode={mode} />
    </div>
  );
}
