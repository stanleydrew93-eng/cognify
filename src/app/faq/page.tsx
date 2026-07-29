"use client";
import { useState } from "react";
import { ChevronDown } from "lucide-react";
import { FAQS, SHORTCUTS } from "@/lib/catalog";
import { PageHeader, cx } from "@/components/ui";
import Scrybe from "@/components/Scrybe";

export default function FaqPage() {
  const [open, setOpen] = useState<number | null>(0);
  const groups = Array.from(new Set(SHORTCUTS.map((s) => s.group)));

  return (
    <div className="mx-auto max-w-4xl">
      <PageHeader
        index="17"
        title="Questions, answered plainly"
        lede="How the lock engine works, where your text goes, and what happens when the model is unreachable."
        right={<Scrybe size={72} expression="patient" />}
      />

      <div className="card divide-y divide-[var(--hairline)] p-0">
        {FAQS.map((f, i) => (
          <div key={f.q}>
            <button
              onClick={() => setOpen(open === i ? null : i)}
              className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left"
            >
              <span className="text-[15px]">{f.q}</span>
              <ChevronDown
                size={15}
                data-motion
                className={cx("shrink-0 text-[var(--ink-faint)]", open === i && "rotate-180 text-[var(--terracotta)]")}
              />
            </button>
            {open === i ? (
              <p className="fade-up px-5 pb-5 text-[14px] leading-[1.7] text-[var(--ink-soft)]">{f.a}</p>
            ) : null}
          </div>
        ))}
      </div>

      <section className="mt-10">
        <span className="mono-label text-[var(--ink-faint)]">§18 — keyboard</span>
        <h2 className="display mt-1 text-[1.8rem]">Everything is one keystroke away</h2>
        <div className="mt-4 grid gap-5 sm:grid-cols-3">
          {groups.map((g) => (
            <div key={g} className="card p-4">
              <div className="mono-label mb-2 text-[var(--ink-faint)]">{g}</div>
              {SHORTCUTS.filter((s) => s.group === g).map((s) => (
                <div key={s.keys + s.label} className="flex items-center justify-between gap-2 py-1 text-[12.5px]">
                  <span className="text-[var(--ink-soft)]">{s.label}</span>
                  <kbd className="rounded-[4px] border border-[var(--hairline)] bg-[var(--cream)] px-1.5 py-0.5 font-mono text-[10.5px]">
                    {s.keys.replace("mod", "⌘")}
                  </kbd>
                </div>
              ))}
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
