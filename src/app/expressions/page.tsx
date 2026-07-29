"use client";
import { useMemo, useState } from "react";
import { EXPRESSIONS } from "@/lib/expressions";
import Scrybe from "@/components/Scrybe";
import { PageHeader, Pill, cx } from "@/components/ui";

export default function ExpressionsPage() {
  const [sel, setSel] = useState(EXPRESSIONS[0].id);
  const [filter, setFilter] = useState("all");
  const active = EXPRESSIONS.find((e) => e.id === sel)!;

  const poses = useMemo(() => Array.from(new Set(EXPRESSIONS.map((e) => e.pose))), []);
  const list = filter === "all" ? EXPRESSIONS : EXPRESSIONS.filter((e) => e.pose === filter);

  return (
    <div className="mx-auto max-w-6xl">
      <PageHeader
        index="12"
        title="Fifty faces"
        lede="Scrybe is one hand-drawn SVG pencil with fourteen eye styles, sixteen mouths, eighteen accessories, seven poses and a numeric brow offset. Twenty-three idle animations, one reaction pop."
      />

      <div className="mb-6 grid gap-5 lg:grid-cols-[280px_1fr]">
        <div className="card sticky top-20 h-fit p-5 text-center">
          <Scrybe size={148} expression={active.id} />
          <div className="display mt-2 text-[1.6rem]">{active.label}</div>
          <p className="mt-1 text-[13px] text-[var(--ink-soft)]">{active.line}</p>
          <dl className="mt-4 space-y-1 border-t border-[var(--hairline)] pt-3 text-left font-mono text-[11px] text-[var(--ink-mute)]">
            {(
              [
                ["eyes", active.eyes],
                ["mouth", active.mouth],
                ["accessory", active.accessory],
                ["pose", active.pose],
                ["brow", `${active.brow > 0 ? "+" : ""}${active.brow}`],
                ["idle", active.idle.replace("s-", "")],
              ] as [string, string][]
            ).map(([k, v]) => (
              <div key={k} className="flex justify-between">
                <dt className="text-[var(--ink-faint)]">{k}</dt>
                <dd>{v}</dd>
              </div>
            ))}
            <div className="flex items-center justify-between">
              <dt className="text-[var(--ink-faint)]">mood ring</dt>
              <dd className="flex items-center gap-1.5">
                <span className="inline-block h-2.5 w-2.5 rounded-full" style={{ background: active.mood }} />
                {active.mood}
              </dd>
            </div>
          </dl>
        </div>

        <div>
          <div className="mb-4 flex flex-wrap gap-2">
            <Pill active={filter === "all"} onClick={() => setFilter("all")}>
              All {EXPRESSIONS.length}
            </Pill>
            {poses.map((p) => (
              <Pill key={p} active={filter === p} onClick={() => setFilter(p)}>
                {p}
              </Pill>
            ))}
          </div>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-5">
            {list.map((e) => (
              <button
                key={e.id}
                data-motion
                onClick={() => setSel(e.id)}
                className={cx(
                  "card flex flex-col items-center gap-1 p-3 hover:border-[var(--terracotta)]",
                  sel === e.id && "border-[var(--terracotta)] bg-[var(--terracotta-soft)]",
                )}
              >
                <Scrybe size={64} expression={e.id} />
                <span className="mono-label text-[var(--ink-mute)]">{e.label}</span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
