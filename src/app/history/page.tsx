"use client";
import { useEffect, useState } from "react";
import { format } from "date-fns";
import { useStore } from "@/lib/store";
import { Button, Empty, PageHeader, Pill } from "@/components/ui";
import { MODES } from "@/lib/catalog";

export default function HistoryPage() {
  const history = useStore((s) => s.history);
  const clearHistory = useStore((s) => s.clearHistory);
  const [mounted, setMounted] = useState(false);
  const [mode, setMode] = useState("all");
  useEffect(() => setMounted(true), []);

  const list = mode === "all" ? history : history.filter((h) => h.mode === mode);

  return (
    <div className="mx-auto max-w-5xl">
      <PageHeader
        index="14"
        title="History"
        lede="A ledger of every run: how many words went in, how many came out, which tier answered, and whether the locks held."
        right={
          history.length ? (
            <Button size="sm" variant="ghost" onClick={() => clearHistory()}>
              Clear history
            </Button>
          ) : null
        }
      />
      {mounted && history.length ? (
        <>
          <div className="mb-4 flex flex-wrap gap-2">
            <Pill active={mode === "all"} onClick={() => setMode("all")}>
              All {history.length}
            </Pill>
            {MODES.map((m) => (
              <Pill key={m.id} active={mode === m.id} onClick={() => setMode(m.id)}>
                {m.label} {history.filter((h) => h.mode === m.id).length}
              </Pill>
            ))}
          </div>
          <div className="card overflow-x-auto p-0">
            <table className="w-full text-left text-[13px]">
              <thead>
                <tr className="border-b border-[var(--hairline)] bg-[var(--cream)]">
                  {["when", "mode", "grade", "in", "out", "locks", "integrity", "tier", "preview"].map((h) => (
                    <th key={h} className="mono-label px-3 py-2 text-[var(--ink-faint)]">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {list.map((h) => (
                  <tr key={h.id} className="border-b border-[var(--hairline-soft)] last:border-0">
                    <td className="whitespace-nowrap px-3 py-2 font-mono text-[11px] text-[var(--ink-faint)]">
                      {format(h.at, "MMM d HH:mm")}
                    </td>
                    <td className="px-3 py-2 text-[var(--terracotta-ink)]">{h.mode}</td>
                    <td className="px-3 py-2 font-mono text-[11px]">{h.grade}</td>
                    <td className="px-3 py-2 font-mono text-[11px]">{h.inWords}</td>
                    <td className="px-3 py-2 font-mono text-[11px]">{h.outWords}</td>
                    <td className="px-3 py-2 font-mono text-[11px] text-[var(--lock)]">{h.locks}</td>
                    <td className="px-3 py-2 font-mono text-[11px]">{h.integrity}%</td>
                    <td className="px-3 py-2 font-mono text-[10px] uppercase text-[var(--ink-faint)]">{h.tier}</td>
                    <td className="max-w-[260px] truncate px-3 py-2 text-[var(--ink-soft)]">{h.preview}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      ) : (
        <Empty title="No runs recorded" body="History fills in as you work. You can switch it off entirely in Settings." />
      )}
    </div>
  );
}
