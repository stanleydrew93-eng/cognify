"use client";
import { useRef, useState } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { Braces, Square, Zap } from "lucide-react";
import { SAMPLES } from "@/lib/catalog";
import Scrybe from "@/components/Scrybe";
import { Button, PageHeader, Pill, Select, Field } from "@/components/ui";

const LEVELS = [
  { id: "g5-6", label: "Absolute beginner" },
  { id: "g7-8", label: "Intro CS student" },
  { id: "g9-10", label: "Junior developer" },
  { id: "college", label: "Experienced engineer" },
];

const LENSES = [
  { id: "walkthrough", label: "Line-by-line walkthrough", ins: "Explain this code line by line in markdown. Use a heading per logical block, then a short bullet per line. Keep every identifier, keyword and literal exactly as written." },
  { id: "docstring", label: "Write docstrings", ins: "Write a docstring for every function in this code, then return the fully documented code in a fenced block. Keep all identifiers unchanged." },
  { id: "bugs", label: "Failure modes", ins: "List the most likely failure modes of this code, each with the exact line that causes it and a one-line fix." },
  { id: "eli5", label: "Explain like I'm five", ins: "Explain what this code does using an everyday analogy, then one short paragraph of literal explanation. Keep identifier names exact." },
];

export default function ExplainCodePage() {
  const [code, setCode] = useState(SAMPLES[4].text);
  const [level, setLevel] = useState("g7-8");
  const [lens, setLens] = useState(LENSES[0]);
  const [out, setOut] = useState("");
  const [busy, setBusy] = useState(false);
  const [expr, setExpr] = useState("analytical");
  const abort = useRef<AbortController | null>(null);

  const run = async () => {
    if (!code.trim()) return;
    abort.current?.abort();
    const ctl = new AbortController();
    abort.current = ctl;
    setBusy(true);
    setOut("");
    setExpr("determined");
    try {
      const res = await fetch("/api/adapt/stream", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        signal: ctl.signal,
        body: JSON.stringify({
          mode: "expand",
          text: code,
          grade: level,
          audience: "undergrad",
          language: "en",
          lock: "strict",
          tone: "Instructional",
          persona: "engineer",
          instructions: lens.ins,
        }),
      });
      const reader = res.body?.getReader();
      if (!reader) throw new Error("no stream");
      const dec = new TextDecoder();
      let buf = "";
      let acc = "";
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        buf += dec.decode(value, { stream: true });
        const parts = buf.split("\n\n");
        buf = parts.pop() ?? "";
        for (const p of parts) {
          const line = p.replace(/^data:\s?/, "").trim();
          if (!line) continue;
          const msg = JSON.parse(line);
          if (msg.type === "delta") {
            acc += msg.value;
            setOut(acc);
          }
          if (msg.type === "done") {
            setOut(msg.value ?? acc);
            setExpr(msg.expression ?? "illuminated");
          }
        }
      }
    } catch {
      setExpr("chagrined");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="mx-auto max-w-6xl">
      <PageHeader
        index="10"
        title="Explain code"
        lede="Streaming markdown walkthroughs. Identifiers, literals and keywords are locked exactly like proper nouns — an explanation that renames a variable is a wrong explanation."
        right={<Scrybe size={72} expression={expr} />}
      />
      <div className="grid gap-5 lg:grid-cols-2">
        <section className="card flex flex-col overflow-hidden p-0">
          <div className="flex items-center justify-between border-b border-[var(--hairline)] px-4 py-2.5">
            <span className="mono-label flex items-center gap-1.5 text-[var(--ink-faint)]">
              <Braces size={11} /> source
            </span>
            <button className="mono-label text-[var(--ink-faint)] hover:text-[var(--terracotta-ink)]" onClick={() => setCode("")}>
              clear
            </button>
          </div>
          <textarea
            value={code}
            onChange={(e) => setCode(e.target.value)}
            spellCheck={false}
            className="scroll-thin min-h-[340px] flex-1 resize-y bg-transparent px-4 py-3 font-mono text-[12.5px] leading-[1.6] outline-none"
            placeholder="Paste a function, a class, a config file…"
          />
          <div className="flex flex-wrap items-center gap-2 border-t border-[var(--hairline)] px-4 py-3">
            <div className="w-44">
              <Field label="reader">
                <Select value={level} onChange={(e) => setLevel(e.target.value)}>
                  {LEVELS.map((l) => (
                    <option key={l.id} value={l.id}>
                      {l.label}
                    </option>
                  ))}
                </Select>
              </Field>
            </div>
            <div className="flex flex-1 flex-wrap items-end gap-1.5">
              {LENSES.map((l) => (
                <Pill key={l.id} active={lens.id === l.id} onClick={() => setLens(l)}>
                  {l.label}
                </Pill>
              ))}
            </div>
          </div>
          <div className="flex justify-end gap-2 border-t border-[var(--hairline)] bg-[var(--cream)] px-4 py-2.5">
            {busy ? (
              <Button size="sm" icon={<Square size={12} />} onClick={() => abort.current?.abort()}>
                Cancel
              </Button>
            ) : null}
            <Button size="sm" variant="primary" icon={<Zap size={13} />} onClick={() => void run()} disabled={busy}>
              {busy ? "Explaining…" : "Explain"}
            </Button>
          </div>
        </section>

        <section className="card scroll-thin min-h-[340px] overflow-y-auto p-5">
          {out ? (
            <div className="prose-read text-[14.5px]">
              <ReactMarkdown remarkPlugins={[remarkGfm]}>{out}</ReactMarkdown>
            </div>
          ) : (
            <div className="flex h-full flex-col items-center justify-center gap-3 text-center">
              <Scrybe size={96} expression="methodical" />
              <p className="max-w-xs text-[13.5px] text-[var(--ink-mute)]">
                Pick a lens and press Explain. The walkthrough streams in as it is written.
              </p>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
