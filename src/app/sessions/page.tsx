"use client";
import { useEffect, useState } from "react";
import { formatDistanceToNow } from "date-fns";
import { Star, Trash2 } from "lucide-react";
import { useStore } from "@/lib/store";
import { Button, Empty, PageHeader, Pill, cx } from "@/components/ui";
import { download } from "@/lib/text";

export default function SessionsPage() {
  const sessions = useStore((s) => s.sessions);
  const removeSession = useStore((s) => s.removeSession);
  const starSession = useStore((s) => s.starSession);
  const clearSessions = useStore((s) => s.clearSessions);
  const [mounted, setMounted] = useState(false);
  const [open, setOpen] = useState("");
  const [onlyStar, setOnlyStar] = useState(false);
  useEffect(() => setMounted(true), []);

  const list = onlyStar ? sessions.filter((s) => s.starred) : sessions;

  return (
    <div className="mx-auto max-w-5xl">
      <PageHeader
        index="13"
        title="Sessions"
        lede="Everything you have run, stored in this browser only. No account, no sync, no copy on any server."
        right={
          sessions.length ? (
            <>
              <Button
                size="sm"
                onClick={() => download("cognify-sessions.json", JSON.stringify(sessions, null, 2), "application/json")}
              >
                Export all
              </Button>
              <Button size="sm" variant="ghost" onClick={() => clearSessions()}>
                Clear
              </Button>
            </>
          ) : null
        }
      />
      {mounted && sessions.length ? (
        <>
          <div className="mb-4 flex gap-2">
            <Pill active={!onlyStar} onClick={() => setOnlyStar(false)}>
              All {sessions.length}
            </Pill>
            <Pill active={onlyStar} onClick={() => setOnlyStar(true)}>
              Starred {sessions.filter((s) => s.starred).length}
            </Pill>
          </div>
          <div className="card divide-y divide-[var(--hairline)] p-0">
            {list.map((s) => (
              <div key={s.id}>
                <div className="flex flex-wrap items-center gap-3 px-4 py-3">
                  <button onClick={() => starSession(s.id)} aria-label="Star" className="text-[var(--ink-faint)] hover:text-[var(--terracotta)]">
                    <Star size={14} fill={s.starred ? "var(--terracotta)" : "none"} color={s.starred ? "var(--terracotta)" : "currentColor"} />
                  </button>
                  <button className="min-w-0 flex-1 text-left" onClick={() => setOpen(open === s.id ? "" : s.id)}>
                    <div className="truncate text-[13.5px]">{s.name}</div>
                    <div className="mono-label text-[var(--ink-faint)]">
                      {s.mode} · {s.grade} · {s.words} words · tier {s.tier || "—"} ·{" "}
                      {formatDistanceToNow(s.createdAt, { addSuffix: true })}
                    </div>
                  </button>
                  <button onClick={() => removeSession(s.id)} aria-label="Delete" className="text-[var(--ink-faint)] hover:text-[var(--del)]">
                    <Trash2 size={14} />
                  </button>
                </div>
                {open === s.id ? (
                  <div className="grid gap-4 border-t border-[var(--hairline)] bg-[var(--cream)] px-4 py-3 md:grid-cols-2">
                    <div>
                      <div className="mono-label mb-1 text-[var(--ink-faint)]">source</div>
                      <p className="max-h-56 overflow-y-auto scroll-thin whitespace-pre-wrap text-[12.5px] text-[var(--ink-soft)]">{s.input}</p>
                    </div>
                    <div>
                      <div className="mono-label mb-1 text-[var(--ink-faint)]">output</div>
                      <p className="max-h-56 overflow-y-auto scroll-thin whitespace-pre-wrap text-[12.5px]">{s.output}</p>
                    </div>
                  </div>
                ) : null}
              </div>
            ))}
          </div>
          <p className={cx("mt-4 text-[12px] text-[var(--ink-faint)]")}>
            Stored under localStorage key <code className="font-mono">cognify-store-v4</code>.
          </p>
        </>
      ) : (
        <Empty
          title="No sessions yet"
          body="Run an adaptation and it is saved here automatically — unless you turn auto-save off in Settings."
        />
      )}
    </div>
  );
}
