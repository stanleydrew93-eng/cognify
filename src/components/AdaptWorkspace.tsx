"use client";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import {
  AlertTriangle, BarChart3, Copy, Download, FileUp, GitCompare, Gauge, Lock,
  Mic, RefreshCw, Save, Share2, Sparkles, Square, Volume2, Wand2, Zap,
} from "lucide-react";
import { AUDIENCES, LEVELS, LANGUAGES, MODES, PERSONAS, SAMPLES, TONES } from "@/lib/catalog";
import { LABEL, STRATEGY_COPY, detectEntities, verifyLocks } from "@/lib/locks";
import { bionicHtml, diffWords, download, escapeHtml, readability, slug, wordCount } from "@/lib/text";
import { useStore } from "@/lib/store";
import type { LockStrategy, Mode } from "@/lib/types";
import Scrybe from "./Scrybe";
import RsvpModal from "./RsvpModal";
import { Button, Eyebrow, Field, Pill, Select, cx } from "./ui";
import { getExpression } from "@/lib/expressions";

interface StreamMsg {
  type: "meta" | "delta" | "done" | "error";
  tier?: string;
  note?: string;
  value?: string;
  expression?: string;
  warnings?: string[];
  locks?: number;
  integrity?: number;
  message?: string;
}

export default function AdaptWorkspace({ mode, compact = false }: { mode: Mode; compact?: boolean }) {
  const modeMeta = MODES.find((m) => m.id === mode)!;
  const settings = useStore((s) => s.settings);
  const setSetting = useStore((s) => s.setSetting);
  const defaults = useStore((s) => s.defaults);
  const setDefault = useStore((s) => s.setDefault);
  const drafts = useStore((s) => s.drafts);
  const setDraft = useStore((s) => s.setDraft);
  const pushHistory = useStore((s) => s.pushHistory);
  const pushVersion = useStore((s) => s.pushVersion);
  const versions = useStore((s) => s.versions);
  const saveSession = useStore((s) => s.saveSession);
  const markStep = useStore((s) => s.markStep);
  const setExpression = useStore((s) => s.setExpression);

  const [input, setInput] = useState("");
  const [question, setQuestion] = useState("");
  const [output, setOutput] = useState("");
  const [running, setRunning] = useState(false);
  const [tier, setTier] = useState<string>("");
  const [note, setNote] = useState("");
  const [warnings, setWarnings] = useState<string[]>([]);
  const [expression, setExpr] = useState(modeMeta.expression);
  const [error, setError] = useState("");
  const [rsvp, setRsvp] = useState(false);
  const [showAnalysis, setShowAnalysis] = useState(false);
  const [extras, setExtras] = useState<{ kind: string; body: string } | null>(null);
  const [extraBusy, setExtraBusy] = useState("");
  const [title, setTitle] = useState("");
  const [compareId, setCompareId] = useState("");
  const [rulerY, setRulerY] = useState<number | null>(null);
  const [copied, setCopied] = useState(false);
  const [exportOpen, setExportOpen] = useState(false);
  const abortRef = useRef<AbortController | null>(null);
  const outRef = useRef<HTMLDivElement | null>(null);
  const [listening, setListening] = useState(false);

  const startListening = useCallback(() => {
    const SR = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SR) return;
    const rec = new SR();
    rec.lang = "en-US";
    rec.continuous = false;
    rec.interimResults = false;
    rec.onresult = (e: any) => {
      const t = e.results[0][0].transcript;
      setInput((prev) => {
        const next = (prev + " " + t).trim();
        setDraft(mode, next);
        return next;
      });
      setExpr("startled");
    };
    rec.onerror = () => setListening(false);
    rec.onend = () => setListening(false);
    rec.start();
    setListening(true);
  }, [mode, setDraft, setExpr]);

  useEffect(() => {
    setInput(drafts[mode] ?? "");
  }, [mode, drafts]);

  const sourceLocks = useMemo(() => detectEntities(input), [input]);
  const report = useMemo(
    () => (output ? verifyLocks(input, output, defaults.lock) : null),
    [input, output, defaults.lock],
  );
  const rIn = useMemo(() => readability(input), [input]);
  const rOut = useMemo(() => readability(output), [output]);

  const run = useCallback(async () => {
    if (!input.trim() || running) return;
    abortRef.current?.abort();
    const ctl = new AbortController();
    abortRef.current = ctl;
    setRunning(true);
    setError("");
    setWarnings([]);
    setOutput("");
    setExtras(null);
    setExpr(mode === "ask" ? "inquisitive" : "determined");
    const payload = {
      mode,
      text: input,
      question,
      grade: defaults.grade,
      audience: defaults.audience,
      language: defaults.language,
      lock: defaults.lock,
      tone: defaults.tone,
      persona: defaults.persona,
      instructions: defaults.instructions,
    };
    try {
      const res = await fetch(settings.streaming ? "/api/adapt/stream" : "/api/adapt", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
        signal: ctl.signal,
      });
      if (!settings.streaming) {
        const data = await res.json();
        if (data.error) throw new Error(data.error);
        finish(data.output, data.expression, data.tier, data.note, data.warnings ?? []);
        return;
      }
      const reader = res.body?.getReader();
      if (!reader) throw new Error("No stream body.");
      const dec = new TextDecoder();
      let buf = "";
      let acc = "";
      let lastNote = "";
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        buf += dec.decode(value, { stream: true });
        const parts = buf.split("\n\n");
        buf = parts.pop() ?? "";
        for (const part of parts) {
          const line = part.replace(/^data:\s?/, "").trim();
          if (!line) continue;
          const msg = JSON.parse(line) as StreamMsg;
          if (msg.type === "meta") {
            lastNote = msg.note ?? "";
            setTier(msg.tier ?? "");
            setNote(lastNote);
            setExpr(msg.tier === "simulation" ? "meticulous" : "energized");
          } else if (msg.type === "delta") {
            acc += msg.value ?? "";
            setOutput(acc);
          } else if (msg.type === "done") {
            finish(msg.value ?? acc, msg.expression ?? "focused", msg.tier ?? "", msg.note ?? lastNote, msg.warnings ?? []);
          } else if (msg.type === "error") {
            throw new Error(msg.message ?? "stream error");
          }
        }
      }
    } catch (err) {
      if ((err as Error).name === "AbortError") {
        setExpr("sheepish");
      } else {
        setError((err as Error).message);
        setExpr("chagrined");
      }
    } finally {
      setRunning(false);
    }

    function finish(text: string, expr: string, t: string, n: string | undefined, w: string[]) {
      setOutput(text);
      setExpr(expr);
      setExpression(expr);
      setTier(t);
      if (n) setNote(n);
      setWarnings(w);
      const rep = verifyLocks(input, text, defaults.lock);
      pushHistory({
        mode,
        grade: defaults.grade,
        inWords: wordCount(input),
        outWords: wordCount(text),
        tier: t,
        locks: rep.entities.length,
        integrity: rep.integrity,
        preview: text.slice(0, 140),
      });
      pushVersion({
        mode,
        input,
        output: text,
        options: {
          mode,
          grade: defaults.grade,
          audience: defaults.audience,
          language: defaults.language,
          lock: defaults.lock,
          tone: defaults.tone,
          persona: defaults.persona,
          instructions: defaults.instructions,
        },
        expression: expr,
        tier: t,
        warnings: w,
      });
      markStep("ranAdapt");
      if (mode !== "adapt") markStep("triedMode");
      if (useStore.getState().settings.autoSaveSessions) {
        saveSession({
          name: text.slice(0, 48).replace(/\s+/g, " ") || "Untitled",
          mode,
          input,
          output: text,
          grade: defaults.grade,
          tier: t,
          words: wordCount(text),
        });
        markStep("savedSession");
      }
    }
  }, [input, question, running, mode, defaults, settings.streaming, note, pushHistory, pushVersion, markStep, saveSession, setExpression]);

  const cancel = () => {
    abortRef.current?.abort();
    setRunning(false);
  };

  /* ---------- keyboard ---------- */
  useEffect(() => {
    const h = (e: KeyboardEvent) => {
      const mod = e.metaKey || e.ctrlKey;
      if (mod && e.key === "Enter") {
        e.preventDefault();
        void run();
      } else if (mod && e.key.toLowerCase() === "b") {
        e.preventDefault();
        setSetting("bionic", !useStore.getState().settings.bionic);
      } else if (mod && e.key.toLowerCase() === "d") {
        e.preventDefault();
        setSetting("showDiff", !useStore.getState().settings.showDiff);
      } else if (mod && e.key.toLowerCase() === "r" && output) {
        e.preventDefault();
        setRsvp(true);
      } else if (mod && e.shiftKey && e.key.toLowerCase() === "c" && output) {
        e.preventDefault();
        void navigator.clipboard.writeText(output);
      }
    };
    window.addEventListener("keydown", h);
    return () => window.removeEventListener("keydown", h);
  }, [run, output, setSetting]);

  /* ---------- AI extras ---------- */
  const runExtra = async (kind: "takeaways" | "questions" | "title" | "improve") => {
    if (!output && kind !== "improve") return;
    setExtraBusy(kind);
    const instructions = {
      takeaways: "Return exactly five key takeaways as a markdown bullet list. Each under 18 words. Preserve locked tokens.",
      questions: "Return exactly five questions a careful reader would still want answered, as a numbered markdown list.",
      title: "Return a single title of at most 8 words. No quotes, no punctuation at the end.",
      improve: "Rewrite the following instruction so it is sharper, more specific and testable. Return only the improved instruction.",
    }[kind];
    try {
      const res = await fetch("/api/adapt", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mode,
          text: kind === "improve" ? defaults.instructions || "Make it clearer." : output,
          grade: defaults.grade,
          audience: defaults.audience,
          language: defaults.language,
          lock: "balanced",
          tone: defaults.tone,
          persona: defaults.persona,
          instructions,
        }),
      });
      const data = await res.json();
      const body = String(data.output ?? "").trim();
      if (kind === "title") setTitle(body.split("\n")[0].replace(/^#+\s*/, "").slice(0, 80));
      else if (kind === "improve") setDefault("instructions", body.slice(0, 600));
      else setExtras({ kind, body });
      setExpr(kind === "questions" ? "inquisitive" : kind === "title" ? "illuminated" : "analytical");
    } catch {
      setError("Extra generation failed.");
    } finally {
      setExtraBusy("");
    }
  };

  /* ---------- exports ---------- */
  const exportAs = (fmt: "md" | "txt" | "html" | "json" | "pdf") => {
    const name = slug(title || `cognify-${mode}`);
    if (fmt === "md") download(`${name}.md`, `# ${title || modeMeta.label}\n\n${output}\n`, "text/markdown");
    if (fmt === "txt") download(`${name}.txt`, output);
    if (fmt === "json")
      download(
        `${name}.json`,
        JSON.stringify({ mode, title, options: defaults, input, output, tier, warnings, locks: report?.counts }, null, 2),
        "application/json",
      );
    if (fmt === "html")
      download(
        `${name}.html`,
        `<!doctype html><meta charset="utf-8"><title>${escapeHtml(title || "COGNIFY")}</title><style>body{max-width:70ch;margin:5rem auto;padding:0 1.5rem;font:16px/1.65 Georgia,serif;background:#faf9f5;color:#141413}</style><h1>${escapeHtml(title || modeMeta.label)}</h1><pre style="white-space:pre-wrap;font:inherit">${escapeHtml(output)}</pre>`,
        "text/html",
      );
    if (fmt === "pdf") {
      const w = window.open("", "_blank");
      if (w) {
        w.document.write(
          `<!doctype html><meta charset="utf-8"><title>${escapeHtml(title || "COGNIFY")}</title><style>body{max-width:70ch;margin:3rem auto;padding:0 1.5rem;font:12pt/1.6 Georgia,serif}</style><h1>${escapeHtml(title || modeMeta.label)}</h1><pre style="white-space:pre-wrap;font:inherit">${escapeHtml(output)}</pre>`,
        );
        w.document.close();
        w.print();
      }
    }
    setExportOpen(false);
  };

  const speak = () => {
    if (!("speechSynthesis" in window) || !output) return;
    if (speechSynthesis.speaking) {
      speechSynthesis.cancel();
      return;
    }
    const u = new SpeechSynthesisUtterance(output.replace(/[#*_>`]/g, ""));
    u.rate = settings.ttsRate;
    u.pitch = settings.ttsPitch;
    speechSynthesis.speak(u);
    setExpr("worldly");
  };

  const share = async () => {
    const payload = { title: title || "COGNIFY", text: output };
    if (navigator.share) {
      try {
        await navigator.share(payload);
        return;
      } catch {
        /* fall through */
      }
    }
    await navigator.clipboard.writeText(output);
    setCopied(true);
    setTimeout(() => setCopied(false), 1600);
  };

  const onDrop = async (e: React.DragEvent) => {
    e.preventDefault();
    const f = e.dataTransfer.files[0];
    if (f) {
      const t = await f.text();
      setInput(t.slice(0, 60000));
      setDraft(mode, t.slice(0, 60000));
      setExpr("startled");
    }
  };

  /* ---------- output rendering ---------- */
  const outputHtml = useMemo(() => {
    if (!output) return "";
    let html = escapeHtml(output);
    if (settings.highlightLocks) {
      const ents = detectEntities(output);
      let built = "";
      let cursor = 0;
      for (const e of ents) {
        built += escapeHtml(output.slice(cursor, e.start));
        built += `<mark class="lock-chip" title="${LABEL[e.type]}">${escapeHtml(e.value)}</mark>`;
        cursor = e.end;
      }
      built += escapeHtml(output.slice(cursor));
      html = built;
    }
    if (settings.bionic) {
      html = html.replace(/(^|>)([^<]+)/g, (_m, a, b) => a + bionicHtml(b, settings.bionicStrength));
    }
    return html;
  }, [output, settings.highlightLocks, settings.bionic, settings.bionicStrength]);

  const diffOps = useMemo(
    () => (settings.showDiff && output ? diffWords(input, output) : []),
    [settings.showDiff, input, output],
  );

  const compareVersion = versions.find((v) => v.id === compareId);
  const readerStyle: React.CSSProperties = {
    fontSize: `${settings.fontScale}px`,
    lineHeight: settings.lineHeight,
    maxWidth: `${settings.measure}ch`,
    textAlign: settings.justify ? "justify" : "left",
    hyphens: settings.hyphenate ? "auto" : "manual",
    fontFamily:
      settings.outputFont === "serif"
        ? "var(--font-serif)"
        : settings.outputFont === "mono"
          ? "var(--font-mono)"
          : "var(--font-sans)",
  };

  return (
    <div className="space-y-5">
      {/* ================= CONTROLS ================= */}
      <section className="card p-4">
        <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-4">
          <Field label="level">
            <Select value={defaults.grade} onChange={(e) => setDefault("grade", e.target.value)}>
              {LEVELS.map((g) => (
                <option key={g.id} value={g.id}>
                  {g.label}
                </option>
              ))}
            </Select>
          </Field>
          <Field label="audience">
            <Select value={defaults.audience} onChange={(e) => setDefault("audience", e.target.value)}>
              {AUDIENCES.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.label}
                </option>
              ))}
            </Select>
          </Field>
          <Field label={mode === "translate" ? "target language" : "output language"}>
            <Select value={defaults.language} onChange={(e) => setDefault("language", e.target.value)}>
              {LANGUAGES.map((l) => (
                <option key={l.id} value={l.id}>
                  {l.label}
                </option>
              ))}
            </Select>
          </Field>
          <Field label="tone">
            <Select value={defaults.tone} onChange={(e) => setDefault("tone", e.target.value)}>
              {TONES.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </Select>
          </Field>
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-2">
          <span className="mono-label mr-1 flex items-center gap-1 text-[var(--ink-faint)]">
            <Lock size={11} /> lock strategy
          </span>
          {(["strict", "balanced", "relaxed"] as LockStrategy[]).map((s) => (
            <Pill
              key={s}
              active={defaults.lock === s}
              title={STRATEGY_COPY[s].body}
              onClick={() => {
                setDefault("lock", s);
                markStep("usedLock");
              }}
            >
              {STRATEGY_COPY[s].title}
            </Pill>
          ))}
          <span className="ml-auto text-[11.5px] text-[var(--ink-faint)]">{STRATEGY_COPY[defaults.lock].body}</span>
        </div>

        <div className="mt-4 grid gap-3 md:grid-cols-[220px_1fr]">
          <Field label="persona">
            <Select value={defaults.persona} onChange={(e) => setDefault("persona", e.target.value)}>
              {PERSONAS.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.label}
                </option>
              ))}
            </Select>
          </Field>
          <Field label="custom instructions">
            <div className="relative">
              <textarea
                value={defaults.instructions}
                onChange={(e) => setDefault("instructions", e.target.value)}
                rows={2}
                placeholder="e.g. Keep every dosage adjacent to the drug it belongs to."
                className="ctl w-full resize-y px-2.5 py-2 text-[13.5px] outline-none"
              />
              <button
                onClick={() => runExtra("improve")}
                disabled={extraBusy === "improve"}
                className="absolute bottom-2 right-2 flex items-center gap-1 rounded-full border border-[var(--hairline)] bg-[var(--parchment-raised)] px-2 py-0.5 text-[11px] text-[var(--ink-mute)] hover:border-[var(--terracotta)] hover:text-[var(--terracotta-ink)]"
              >
                <Wand2 size={10} />
                {extraBusy === "improve" ? "improving…" : "improve this prompt"}
              </button>
            </div>
          </Field>
        </div>
      </section>

      {/* ================= INPUT / OUTPUT ================= */}
      <div className={cx("grid gap-5", compact ? "lg:grid-cols-1" : "lg:grid-cols-2")}>
        {/* INPUT */}
        <section className="card flex flex-col overflow-hidden p-0" onDragOver={(e) => e.preventDefault()} onDrop={onDrop}>
          <div className="flex items-center justify-between border-b border-[var(--hairline)] px-4 py-2.5">
            <Eyebrow>source</Eyebrow>
            <div className="flex items-center gap-2">
              <label className="mono-label flex cursor-pointer items-center gap-1 text-[var(--ink-faint)] hover:text-[var(--terracotta-ink)]">
                <FileUp size={11} /> upload
                <input
                  type="file"
                  accept=".txt,.md,.csv,.json,.ts,.tsx,.js,.py"
                  className="hidden"
                  onChange={async (e) => {
                    const f = e.target.files?.[0];
                    if (f) {
                      const t = (await f.text()).slice(0, 60000);
                      setInput(t);
                      setDraft(mode, t);
                    }
                  }}
                />
              </label>
              <button
                onClick={startListening}
                disabled={listening}
                className={cx(
                  "mono-label flex items-center gap-1 hover:text-[var(--terracotta-ink)]",
                  listening ? "text-[var(--terracotta)]" : "text-[var(--ink-faint)]",
                )}
                title={listening ? "Listening…" : "Speech to text"}
              >
                <Mic size={11} />
                {listening ? "listening…" : "speak"}
              </button>
              <button
                className="mono-label text-[var(--ink-faint)] hover:text-[var(--terracotta-ink)]"
                onClick={() => {
                  setInput("");
                  setDraft(mode, "");
                  setOutput("");
                }}
              >
                clear
              </button>
            </div>
          </div>
          <div className="border-b border-[var(--hairline)] px-4 py-2.5">
            <input
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              placeholder={mode === "ask" ? "Ask a question the source can actually answer…" : "Special requirements — be specific about what to include or avoid…"}
              className="w-full bg-transparent text-[14px] outline-none placeholder:text-[var(--ink-faint)]"
            />
          </div>
          <textarea
            value={input}
            onChange={(e) => {
              setInput(e.target.value);
              setDraft(mode, e.target.value);
            }}
            placeholder="Paste dense text here, or drag a file onto this pane."
            className="scroll-thin min-h-[280px] flex-1 resize-y bg-transparent px-4 py-3 font-[var(--font-sans)] text-[14.5px] leading-[1.65] outline-none placeholder:text-[var(--ink-faint)]"
          />
          <div className="flex flex-wrap items-center gap-1.5 border-t border-[var(--hairline)] px-4 py-2.5">
            <span className="mono-label mr-1 text-[var(--ink-faint)]">samples</span>
            {SAMPLES.map((s) => (
              <Pill
                key={s.id}
                onClick={() => {
                  setInput(s.text);
                  setDraft(mode, s.text);
                  setExpr("curious");
                }}
              >
                {s.label}
              </Pill>
            ))}
          </div>
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--hairline)] bg-[var(--cream)] px-4 py-2.5">
            <div className="flex flex-wrap gap-3 font-mono text-[10.5px] text-[var(--ink-mute)]">
              <span>{rIn.words} words</span>
              <span>{rIn.sentences} sentences</span>
              <span>grade {rIn.fleschKincaid}</span>
              <span className="text-[var(--lock)]">{sourceLocks.length} locked</span>
            </div>
            <div className="flex gap-2">
              {running ? (
                <Button size="sm" variant="outline" icon={<Square size={12} />} onClick={cancel}>
                  Cancel
                </Button>
              ) : null}
              <Button
                size="sm"
                variant="primary"
                icon={<Zap size={13} />}
                onClick={() => void run()}
                disabled={running || !input.trim()}
              >
                {running ? "Running…" : `${modeMeta.verb} ⌘↵`}
              </Button>
            </div>
          </div>
        </section>

        {/* OUTPUT */}
        <section className="card flex flex-col overflow-hidden p-0">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--hairline)] px-4 py-2.5">
            <Eyebrow>{title ? title : "output"}</Eyebrow>
            <div className="flex flex-wrap items-center gap-1.5">
              <IconBtn label="Retry" onClick={() => void run()} disabled={running || !input.trim()}>
                <RefreshCw size={12} />
              </IconBtn>
              <IconBtn label="Read aloud" onClick={speak} disabled={!output}>
                <Volume2 size={12} />
              </IconBtn>
              <IconBtn label="RSVP" onClick={() => setRsvp(true)} disabled={!output}>
                <Gauge size={12} />
              </IconBtn>
              <IconBtn
                label="Diff"
                active={settings.showDiff}
                onClick={() => setSetting("showDiff", !settings.showDiff)}
                disabled={!output}
              >
                <GitCompare size={12} />
              </IconBtn>
              <IconBtn label="Analyze" active={showAnalysis} onClick={() => setShowAnalysis((v) => !v)} disabled={!output}>
                <BarChart3 size={12} />
              </IconBtn>
              <IconBtn
                label="Copy"
                onClick={() => {
                  void navigator.clipboard.writeText(output);
                  setCopied(true);
                  setTimeout(() => setCopied(false), 1400);
                }}
                disabled={!output}
              >
                <Copy size={12} />
              </IconBtn>
              <div className="relative">
                <IconBtn label="Export" onClick={() => setExportOpen((v) => !v)} disabled={!output}>
                  <Download size={12} />
                </IconBtn>
                {exportOpen ? (
                  <div className="card fade-up absolute right-0 top-7 z-30 w-32 p-1">
                    {(["md", "txt", "html", "json", "pdf"] as const).map((f) => (
                      <button
                        key={f}
                        onClick={() => exportAs(f)}
                        className="block w-full rounded-[4px] px-2 py-1 text-left font-mono text-[11px] hover:bg-[var(--cream)]"
                      >
                        .{f}
                      </button>
                    ))}
                  </div>
                ) : null}
              </div>
              <IconBtn label="Share" onClick={() => void share()} disabled={!output}>
                <Share2 size={12} />
              </IconBtn>
              <IconBtn
                label="Save session"
                onClick={() => {
                  saveSession({
                    name: title || output.slice(0, 48) || "Untitled",
                    mode,
                    input,
                    output,
                    grade: defaults.grade,
                    tier,
                    words: wordCount(output),
                  });
                  markStep("savedSession");
                  setExpr("content");
                }}
                disabled={!output}
              >
                <Save size={12} />
              </IconBtn>
            </div>
          </div>

          <div
            ref={outRef}
            onMouseMove={(e) => {
              if (!settings.focusRuler) return;
              const r = e.currentTarget.getBoundingClientRect();
              setRulerY(e.clientY - r.top);
            }}
            onMouseLeave={() => setRulerY(null)}
            className="scroll-thin relative min-h-[320px] flex-1 overflow-y-auto px-5 py-4"
          >
            {settings.focusRuler && rulerY !== null ? (
              <>
                <div className="pointer-events-none absolute inset-x-0 z-10 bg-[var(--ink)]/[0.045]" style={{ top: 0, height: Math.max(0, rulerY - 18) }} />
                <div className="pointer-events-none absolute inset-x-0 z-10 border-y border-[var(--terracotta)]/30" style={{ top: rulerY - 18, height: 36 }} />
                <div className="pointer-events-none absolute inset-x-0 bottom-0 z-10 bg-[var(--ink)]/[0.045]" style={{ top: rulerY + 18 }} />
              </>
            ) : null}

            {error ? (
              <div className="flex items-start gap-2 rounded-[6px] border border-[var(--del)]/40 bg-[var(--del-bg)] px-3 py-2 text-[13px] text-[var(--del)]">
                <AlertTriangle size={14} className="mt-0.5 shrink-0" /> {error}
              </div>
            ) : null}

            {!output && !running && !error ? (
              <div className="flex h-full flex-col items-center justify-center gap-3 py-12 text-center">
                <Scrybe size={104} expression={modeMeta.expression} />
                <p className="max-w-sm text-[13.5px] text-[var(--ink-mute)]">{modeMeta.blurb}</p>
                <p className="mono-label text-[var(--ink-faint)]">press ⌘↵ to run</p>
              </div>
            ) : null}

            {settings.showDiff && output ? (
              <div aria-live="polite" className="prose-read whitespace-pre-wrap" style={readerStyle}>
                {diffOps.map((op, i) => (
                  <span key={i} className={op.type === "add" ? "diff-add" : op.type === "del" ? "diff-del" : undefined}>
                    {op.value}
                  </span>
                ))}
              </div>
            ) : output ? (
              settings.bionic || settings.highlightLocks ? (
                <div
                  className={cx("prose-read whitespace-pre-wrap", settings.bionic && "bionic", running && "stream-cursor")}
                  style={readerStyle}
                  dangerouslySetInnerHTML={{ __html: outputHtml }}
                />
              ) : (
                <div className={cx("prose-read", running && "stream-cursor")} style={readerStyle}>
                  <ReactMarkdown remarkPlugins={[remarkGfm]}>{output}</ReactMarkdown>
                </div>
              )
            ) : null}
          </div>

          {/* stats bar */}
          {settings.showStats ? (
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 border-t border-[var(--hairline)] bg-[var(--cream)] px-4 py-2.5 font-mono text-[10.5px] text-[var(--ink-mute)]">
              <span>{rOut.words} words</span>
              <span>
                grade {rIn.fleschKincaid} → <span className="text-[var(--terracotta-ink)]">{rOut.fleschKincaid}</span>
              </span>
              <span>{rOut.avgSentence} w/sentence</span>
              <span>ease {rOut.fleschEase}</span>
              <span>{rOut.readingMinutes} min read</span>
              {report ? (
                <span className="text-[var(--lock)]">
                  locks {report.preserved}/{report.entities.length} · {report.integrity}%
                </span>
              ) : null}
              {tier ? <span className="ml-auto uppercase tracking-[0.14em]">tier · {tier}</span> : null}
            </div>
          ) : null}
        </section>
      </div>

      {/* ================= WARNINGS ================= */}
      {settings.showWarnings && (warnings.length > 0 || (report?.warnings.length ?? 0) > 0) ? (
        <section className="card border-[var(--lock)]/40 bg-[var(--lock-bg)] p-4">
          <div className="mono-label flex items-center gap-1.5 text-[var(--lock)]">
            <AlertTriangle size={12} /> lock verification
          </div>
          <ul className="mt-2 space-y-1 text-[13px] text-[var(--lock)]">
            {Array.from(new Set([...warnings, ...(report?.warnings ?? [])])).map((w) => (
              <li key={w}>· {w}</li>
            ))}
          </ul>
        </section>
      ) : null}

      {/* ================= AI EXTRAS + SCRYBE STRIP ================= */}
      <section className="grid gap-5 lg:grid-cols-[1fr_280px]">
        <div className="card p-4">
          <div className="flex flex-wrap items-center gap-2">
            <span className="mono-label mr-1 text-[var(--ink-faint)]">ai extras</span>
            <Button size="sm" icon={<Sparkles size={12} />} disabled={!output || !!extraBusy} onClick={() => runExtra("takeaways")}>
              {extraBusy === "takeaways" ? "Thinking…" : "Key takeaways"}
            </Button>
            <Button size="sm" icon={<Sparkles size={12} />} disabled={!output || !!extraBusy} onClick={() => runExtra("questions")}>
              {extraBusy === "questions" ? "Thinking…" : "Suggested questions"}
            </Button>
            <Button size="sm" icon={<Sparkles size={12} />} disabled={!output || !!extraBusy} onClick={() => runExtra("title")}>
              {extraBusy === "title" ? "Thinking…" : "Smart title"}
            </Button>
            {versions.length > 1 ? (
              <select
                value={compareId}
                onChange={(e) => setCompareId(e.target.value)}
                className="ctl ml-auto px-2 py-1 text-[12px]"
              >
                <option value="">compare with version…</option>
                {versions.slice(0, 12).map((v) => (
                  <option key={v.id} value={v.id}>
                    {v.mode} · {new Date(v.createdAt).toLocaleTimeString()} · {wordCount(v.output)}w
                  </option>
                ))}
              </select>
            ) : null}
          </div>

          {extras ? (
            <div className="prose-read mt-3 border-t border-[var(--hairline)] pt-3 text-[14px]">
              <ReactMarkdown remarkPlugins={[remarkGfm]}>{extras.body}</ReactMarkdown>
            </div>
          ) : null}

          {compareVersion ? (
            <div className="mt-3 border-t border-[var(--hairline)] pt-3">
              <div className="mono-label mb-2 text-[var(--ink-faint)]">version compare</div>
              <div className="grid gap-3 md:grid-cols-2">
                <div className="rounded-[6px] bg-[var(--cream)] p-3 text-[13px]">
                  <div className="mono-label mb-1 text-[var(--ink-faint)]">stored</div>
                  <p className="line-clamp-6 whitespace-pre-wrap">{compareVersion.output.slice(0, 700)}</p>
                </div>
                <div className="rounded-[6px] bg-[var(--cream)] p-3 text-[13px]">
                  <div className="mono-label mb-1 text-[var(--ink-faint)]">current</div>
                  <p className="line-clamp-6 whitespace-pre-wrap">{output.slice(0, 700)}</p>
                </div>
              </div>
            </div>
          ) : null}

          {showAnalysis && output ? (
            <div className="mt-3 grid gap-4 border-t border-[var(--hairline)] pt-3 md:grid-cols-3">
              <AnalysisCol title="source" r={rIn} />
              <AnalysisCol title="output" r={rOut} />
              <div>
                <div className="mono-label mb-1.5 text-[var(--ink-faint)]">locked entities</div>
                <ul className="space-y-1 text-[12.5px] text-[var(--ink-soft)]">
                  {report
                    ? Object.entries(report.counts).map(([k, v]) => (
                        <li key={k} className="flex justify-between">
                          <span>{LABEL[k as keyof typeof LABEL]}</span>
                          <span className="font-mono">{v}</span>
                        </li>
                      ))
                    : null}
                </ul>
              </div>
            </div>
          ) : null}
        </div>

        {settings.showScrybe ? (
          <div className="card flex flex-col items-center gap-2 p-4 text-center">
            <Scrybe size={96} expression={expression} />
            <div className="mono-label text-[var(--terracotta-ink)]">{getExpression(expression).label}</div>
            {settings.scrybeChatter ? (
              <p className="text-[12.5px] text-[var(--ink-mute)]">{getExpression(expression).line}</p>
            ) : null}
            {note ? <p className="mt-1 border-t border-[var(--hairline)] pt-2 text-[11px] text-[var(--ink-faint)]">{note}</p> : null}
          </div>
        ) : null}
      </section>

      {/* typography quick controls */}
      <section className="card flex flex-wrap items-center gap-4 p-3">
        <span className="mono-label text-[var(--ink-faint)]">reading aids</span>
        <Pill active={settings.bionic} onClick={() => setSetting("bionic", !settings.bionic)}>
          Bionic
        </Pill>
        <Pill active={settings.focusRuler} onClick={() => setSetting("focusRuler", !settings.focusRuler)}>
          Focus ruler
        </Pill>
        <Pill active={settings.highlightLocks} onClick={() => setSetting("highlightLocks", !settings.highlightLocks)}>
          Highlight locks
        </Pill>
        <Pill active={settings.streaming} onClick={() => setSetting("streaming", !settings.streaming)}>
          Streaming
        </Pill>
        <label className="flex items-center gap-2 text-[12px] text-[var(--ink-mute)]">
          size
          <input
            type="range"
            min={13}
            max={24}
            value={settings.fontScale}
            onChange={(e) => setSetting("fontScale", Number(e.target.value))}
            className="w-24 accent-[var(--terracotta)]"
          />
        </label>
        <label className="flex items-center gap-2 text-[12px] text-[var(--ink-mute)]">
          leading
          <input
            type="range"
            min={1.3}
            max={2.2}
            step={0.05}
            value={settings.lineHeight}
            onChange={(e) => setSetting("lineHeight", Number(e.target.value))}
            className="w-24 accent-[var(--terracotta)]"
          />
        </label>
        <label className="flex items-center gap-2 text-[12px] text-[var(--ink-mute)]">
          measure
          <input
            type="range"
            min={40}
            max={95}
            value={settings.measure}
            onChange={(e) => setSetting("measure", Number(e.target.value))}
            className="w-24 accent-[var(--terracotta)]"
          />
        </label>
        {copied ? <span className="mono-label text-[var(--terracotta-ink)]">copied</span> : null}
      </section>

      {rsvp ? <RsvpModal text={output} onClose={() => setRsvp(false)} /> : null}
    </div>
  );
}

function IconBtn({
  children,
  label,
  onClick,
  disabled,
  active,
}: {
  children: React.ReactNode;
  label: string;
  onClick: () => void;
  disabled?: boolean;
  active?: boolean;
}) {
  return (
    <button
      data-motion
      title={label}
      aria-label={label}
      onClick={onClick}
      disabled={disabled}
      className={cx(
        "rounded-[6px] border px-1.5 py-1 disabled:opacity-35",
        active
          ? "border-[var(--terracotta)] bg-[var(--terracotta-soft)] text-[var(--terracotta-ink)]"
          : "border-[var(--hairline)] text-[var(--ink-mute)] hover:border-[var(--terracotta)] hover:text-[var(--terracotta-ink)]",
      )}
    >
      {children}
    </button>
  );
}

function AnalysisCol({ title, r }: { title: string; r: ReturnType<typeof readability> }) {
  const rows: [string, string | number][] = [
    ["words", r.words],
    ["sentences", r.sentences],
    ["avg sentence", r.avgSentence],
    ["syll / word", r.syllablesPerWord],
    ["flesch-kincaid", r.fleschKincaid],
    ["reading ease", r.fleschEase],
    ["hard words", `${r.hardWordPct}%`],
  ];
  return (
    <div>
      <div className="mono-label mb-1.5 text-[var(--ink-faint)]">{title}</div>
      <ul className="space-y-1 text-[12.5px] text-[var(--ink-soft)]">
        {rows.map(([k, v]) => (
          <li key={k} className="flex justify-between">
            <span>{k}</span>
            <span className="font-mono">{v}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
