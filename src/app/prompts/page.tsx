"use client";
import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Check, Copy } from "lucide-react";
import { MODES, PROMPTS, PROMPT_CATEGORIES } from "@/lib/catalog";
import { useStore } from "@/lib/store";
import { Button, PageHeader, Pill } from "@/components/ui";

export default function PromptsPage() {
  const router = useRouter();
  const setDefault = useStore((s) => s.setDefault);
  const [cat, setCat] = useState("All");
  const [q, setQ] = useState("");
  const [used, setUsed] = useState("");

  const list = useMemo(
    () =>
      PROMPTS.filter((p) => (cat === "All" || p.category === cat) && (p.title + p.body).toLowerCase().includes(q.toLowerCase())),
    [cat, q],
  );

  return (
    <div className="mx-auto max-w-6xl">
      <PageHeader
        index="11"
        title="Prompt library"
        lede="Forty-three instructions written for real documents — statutes, discharge notes, abstracts, release notes. Load one into the workspace and adjust."
      />
      <div className="mb-6 flex flex-wrap items-center gap-2">
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Search prompts…"
          className="ctl w-full max-w-xs px-3 py-1.5 text-[13.5px] outline-none sm:w-auto"
        />
        <Pill active={cat === "All"} onClick={() => setCat("All")}>
          All {PROMPTS.length}
        </Pill>
        {PROMPT_CATEGORIES.map((c) => (
          <Pill key={c} active={cat === c} onClick={() => setCat(c)}>
            {c}
          </Pill>
        ))}
      </div>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {list.map((p) => {
          const mode = MODES.find((m) => m.id === p.mode)!;
          return (
            <article key={p.id} className="card flex flex-col p-4" data-motion>
              <div className="flex items-start justify-between gap-3">
                <h3 className="display text-[1.25rem] leading-tight">{p.title}</h3>
                <span className="mono-label shrink-0 text-[var(--terracotta-ink)]">{p.mode}</span>
              </div>
              <p className="mt-2 flex-1 text-[13px] leading-[1.6] text-[var(--ink-soft)]">{p.body}</p>
              <div className="mt-3 flex items-center justify-between border-t border-[var(--hairline)] pt-3">
                <span className="mono-label text-[var(--ink-faint)]">{p.category}</span>
                <div className="flex gap-1.5">
                  <Button
                    size="sm"
                    variant="quiet"
                    icon={used === p.id ? <Check size={11} /> : <Copy size={11} />}
                    onClick={() => {
                      void navigator.clipboard.writeText(p.body);
                      setUsed(p.id);
                      setTimeout(() => setUsed(""), 1400);
                    }}
                  >
                    {used === p.id ? "Copied" : "Copy"}
                  </Button>
                  <Button
                    size="sm"
                    onClick={() => {
                      setDefault("instructions", p.body);
                      router.push(mode.route);
                    }}
                  >
                    Use in {mode.label}
                  </Button>
                </div>
              </div>
            </article>
          );
        })}
      </div>
      {!list.length ? (
        <p className="mt-10 text-center text-[14px] text-[var(--ink-mute)]">No prompt matches that.</p>
      ) : null}
    </div>
  );
}
