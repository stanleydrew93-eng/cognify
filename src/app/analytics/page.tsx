"use client";
import { useEffect, useMemo, useState } from "react";
import { format } from "date-fns";
import {
  Area, AreaChart, Bar, BarChart, CartesianGrid, Cell, Line, LineChart, Pie, PieChart,
  ResponsiveContainer, Tooltip, XAxis, YAxis,
} from "recharts";
import { useStore } from "@/lib/store";
import { MODES } from "@/lib/catalog";
import { Empty, PageHeader, Stat } from "@/components/ui";
import Scrybe from "@/components/Scrybe";

const PALETTE = ["#c96442", "#7d6b4f", "#6b7d8f", "#7d8f7d", "#a4784e"];

export default function AnalyticsPage() {
  const history = useStore((s) => s.history);
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  const data = useMemo(() => {
    const asc = [...history].sort((a, b) => a.at - b.at);
    const byDay = new Map<string, { day: string; runs: number; words: number }>();
    for (const h of asc) {
      const key = format(h.at, "MMM d");
      const cur = byDay.get(key) ?? { day: key, runs: 0, words: 0 };
      cur.runs++;
      cur.words += h.inWords;
      byDay.set(key, cur);
    }
    const modeCounts = MODES.map((m) => ({
      name: m.label,
      value: history.filter((h) => h.mode === m.id).length,
    })).filter((m) => m.value > 0);
    const compression = asc.slice(-14).map((h, i) => ({
      run: `#${i + 1}`,
      in: h.inWords,
      out: h.outWords,
    }));
    const integrity = asc.slice(-20).map((h, i) => ({ run: i + 1, integrity: h.integrity, locks: h.locks }));
    return { timeline: [...byDay.values()], modeCounts, compression, integrity, asc };
  }, [history]);

  if (!mounted) return null;

  if (!history.length) {
    return (
      <div className="mx-auto max-w-5xl">
        <PageHeader index="15" title="Analytics" lede="Charts built from your local run ledger. Nothing is reported anywhere." />
        <Empty title="Nothing to chart yet" body="Run a few adaptations and this page fills with your own reading data." />
      </div>
    );
  }

  const totalWords = history.reduce((a, h) => a + h.inWords, 0);
  const avgIntegrity = Math.round(history.reduce((a, h) => a + h.integrity, 0) / history.length);
  const totalLocks = history.reduce((a, h) => a + h.locks, 0);
  const avgCompression = Math.round(
    (history.reduce((a, h) => a + (h.inWords ? h.outWords / h.inWords : 1), 0) / history.length) * 100,
  );
  const favouriteMode = data.modeCounts.sort((a, b) => b.value - a.value)[0]?.name ?? "Adapt";
  const simRuns = history.filter((h) => h.tier === "simulation").length;

  const insights = [
    `You have run ${history.length} adaptation${history.length === 1 ? "" : "s"} across ${data.timeline.length} day${data.timeline.length === 1 ? "" : "s"}.`,
    `Output averages ${avgCompression}% of source length — ${avgCompression < 90 ? "you compress more than you expand." : "you expand more than you compress."}`,
    `${totalLocks} entities have been locked in total; integrity averages ${avgIntegrity}%.`,
    `${favouriteMode} is your most-used instrument.`,
    simRuns ? `${simRuns} run${simRuns === 1 ? "" : "s"} fell through to the offline simulation tier.` : "Every run reached a live model tier.",
    avgIntegrity === 100
      ? "No locked entity has ever gone missing on this device."
      : `${100 - avgIntegrity}% average loss means some rewrites need a stricter lock strategy.`,
  ];

  const axis = { stroke: "var(--ink-faint)", fontSize: 10, fontFamily: "var(--font-jetbrains)" };
  const tip = {
    contentStyle: {
      background: "var(--parchment-raised)",
      border: "1px solid var(--hairline)",
      borderRadius: 8,
      fontSize: 12,
      color: "var(--ink)",
    },
  };

  return (
    <div className="mx-auto max-w-6xl">
      <PageHeader
        index="15"
        title="Analytics"
        lede="Four charts and six observations, computed in your browser from your own ledger."
        right={<Scrybe size={72} expression="analytical" />}
      />

      <div className="mb-6 grid gap-6 border-b border-[var(--hairline)] pb-6 sm:grid-cols-4">
        <Stat label="total runs" value={history.length} />
        <Stat label="words in" value={totalWords.toLocaleString()} />
        <Stat label="entities locked" value={totalLocks} />
        <Stat label="avg integrity" value={`${avgIntegrity}%`} />
      </div>

      <div className="grid gap-5 lg:grid-cols-2">
        <div className="card p-5">
          <div className="mono-label mb-3 text-[var(--ink-faint)]">runs over time</div>
          <div className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={data.timeline}>
                <CartesianGrid stroke="var(--hairline)" strokeDasharray="2 4" vertical={false} />
                <XAxis dataKey="day" {...axis} tickLine={false} />
                <YAxis {...axis} tickLine={false} width={26} allowDecimals={false} />
                <Tooltip {...tip} />
                <Area type="monotone" dataKey="runs" stroke="#c96442" fill="#c96442" fillOpacity={0.16} strokeWidth={1.6} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card p-5">
          <div className="mono-label mb-3 text-[var(--ink-faint)]">source vs output length</div>
          <div className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data.compression}>
                <CartesianGrid stroke="var(--hairline)" strokeDasharray="2 4" vertical={false} />
                <XAxis dataKey="run" {...axis} tickLine={false} />
                <YAxis {...axis} tickLine={false} width={34} />
                <Tooltip {...tip} />
                <Bar dataKey="in" fill="#7d6b4f" radius={[3, 3, 0, 0]} />
                <Bar dataKey="out" fill="#c96442" radius={[3, 3, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card p-5">
          <div className="mono-label mb-3 text-[var(--ink-faint)]">mode distribution</div>
          <div className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={data.modeCounts} dataKey="value" nameKey="name" innerRadius={44} outerRadius={72} paddingAngle={2}>
                  {data.modeCounts.map((_, i) => (
                    <Cell key={i} fill={PALETTE[i % PALETTE.length]} stroke="var(--parchment-raised)" />
                  ))}
                </Pie>
                <Tooltip {...tip} />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="mt-2 flex flex-wrap gap-3">
            {data.modeCounts.map((m, i) => (
              <span key={m.name} className="mono-label flex items-center gap-1.5 text-[var(--ink-mute)]">
                <span className="inline-block h-2 w-2 rounded-full" style={{ background: PALETTE[i % PALETTE.length] }} />
                {m.name} {m.value}
              </span>
            ))}
          </div>
        </div>

        <div className="card p-5">
          <div className="mono-label mb-3 text-[var(--ink-faint)]">lock integrity trend</div>
          <div className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={data.integrity}>
                <CartesianGrid stroke="var(--hairline)" strokeDasharray="2 4" vertical={false} />
                <XAxis dataKey="run" {...axis} tickLine={false} />
                <YAxis {...axis} domain={[0, 100]} tickLine={false} width={30} />
                <Tooltip {...tip} />
                <Line type="monotone" dataKey="integrity" stroke="#c96442" strokeWidth={1.8} dot={{ r: 2, fill: "#c96442" }} />
                <Line type="monotone" dataKey="locks" stroke="#7d6b4f" strokeWidth={1.2} dot={false} strokeDasharray="3 3" />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <section className="mt-8">
        <div className="mono-label mb-3 text-[var(--ink-faint)]">six observations</div>
        <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
          {insights.map((t, i) => (
            <div key={i} className="card p-4">
              <span className="mono-label text-[var(--terracotta-ink)]">{String(i + 1).padStart(2, "0")}</span>
              <p className="mt-1.5 text-[13.5px] text-[var(--ink-soft)]">{t}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
