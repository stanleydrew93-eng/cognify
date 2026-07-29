"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import { Pause, Play, RotateCcw, X } from "lucide-react";
import { useStore } from "@/lib/store";
import { words } from "@/lib/text";
import { Button } from "./ui";

export default function RsvpModal({ text, onClose }: { text: string; onClose: () => void }) {
  const wpm = useStore((s) => s.settings.rsvpWpm);
  const chunk = useStore((s) => s.settings.rsvpChunk);
  const setSetting = useStore((s) => s.setSetting);
  const tokens = useMemo(() => {
    const w = words(text.replace(/[#*_>`]/g, ""));
    const groups: string[] = [];
    for (let i = 0; i < w.length; i += chunk) groups.push(w.slice(i, i + chunk).join(" "));
    return groups;
  }, [text, chunk]);
  const [i, setI] = useState(0);
  const [playing, setPlaying] = useState(true);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (!playing || i >= tokens.length) return;
    const base = 60000 / wpm;
    const w = tokens[i] ?? "";
    const delay = base * chunk * (w.length > 9 ? 1.4 : /[.!?,;:]$/.test(w) ? 1.9 : 1);
    timer.current = setTimeout(() => setI((n) => n + 1), delay);
    return () => {
      if (timer.current) clearTimeout(timer.current);
    };
  }, [i, playing, wpm, chunk, tokens]);

  useEffect(() => {
    const h = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === " ") {
        e.preventDefault();
        setPlaying((p) => !p);
      }
    };
    window.addEventListener("keydown", h);
    return () => window.removeEventListener("keydown", h);
  }, [onClose]);

  const done = i >= tokens.length;
  const current = done ? "done." : tokens[i];
  const pivot = Math.min(Math.floor(current.length / 2.6), current.length - 1);

  return (
    <div className="fixed inset-0 z-[80] flex flex-col items-center justify-center bg-[var(--parchment)]/97 backdrop-blur-sm">
      <button
        onClick={onClose}
        className="absolute right-6 top-6 text-[var(--ink-mute)] hover:text-[var(--ink)]"
        aria-label="Close RSVP"
      >
        <X size={18} />
      </button>
      <div className="eyebrow mb-8">RSVP · rapid serial visual presentation</div>
      <div className="relative w-full max-w-2xl border-y border-[var(--hairline)] py-14 text-center">
        <span className="absolute left-1/2 top-0 h-3 w-px bg-[var(--terracotta)]" />
        <span className="absolute bottom-0 left-1/2 h-3 w-px bg-[var(--terracotta)]" />
        <div className="font-mono text-[clamp(1.5rem,4vw,2.6rem)] leading-none tracking-tight">
          <span>{current.slice(0, pivot)}</span>
          <span className="text-[var(--terracotta)]">{current.slice(pivot, pivot + 1)}</span>
          <span>{current.slice(pivot + 1)}</span>
        </div>
      </div>
      <div className="mt-6 flex items-center gap-3">
        <Button size="sm" onClick={() => setPlaying((p) => !p)} icon={playing ? <Pause size={13} /> : <Play size={13} />}>
          {playing ? "Pause" : "Play"}
        </Button>
        <Button size="sm" onClick={() => { setI(0); setPlaying(true); }} icon={<RotateCcw size={13} />}>
          Restart
        </Button>
        <div className="font-mono text-[11px] text-[var(--ink-faint)]">
          {Math.min(i + 1, tokens.length)} / {tokens.length}
        </div>
      </div>
      <div className="mt-6 flex w-full max-w-md items-center gap-3">
        <span className="mono-label w-14 text-[var(--ink-faint)]">{wpm} wpm</span>
        <input
          type="range"
          min={150}
          max={900}
          step={10}
          value={wpm}
          onChange={(e) => setSetting("rsvpWpm", Number(e.target.value))}
          className="flex-1 accent-[var(--terracotta)]"
        />
        <span className="mono-label w-16 text-right text-[var(--ink-faint)]">{chunk} word</span>
        <input
          type="range"
          min={1}
          max={4}
          value={chunk}
          onChange={(e) => setSetting("rsvpChunk", Number(e.target.value))}
          className="w-20 accent-[var(--terracotta)]"
        />
      </div>
      <div className="mt-8 h-px w-full max-w-2xl bg-[var(--hairline)]">
        <div
          className="h-px bg-[var(--terracotta)]"
          style={{ width: `${tokens.length ? (i / tokens.length) * 100 : 0}%` }}
        />
      </div>
      <p className="mt-4 text-[11.5px] text-[var(--ink-faint)]">Space toggles play · Esc closes</p>
    </div>
  );
}
