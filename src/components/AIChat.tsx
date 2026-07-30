"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { Send, Loader2, X } from "lucide-react";
import Scrybe from "./Scrybe";

interface Msg {
  role: "user" | "assistant";
  content: string;
}

export default function AIChat({ onClose }: { onClose?: () => void }) {
  const [messages, setMessages] = useState<Msg[]>([
    { role: "assistant", content: "Hello! I'm Scrybe. Ask me anything about COGNIFY or about improving your text." },
  ]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const listRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight, behavior: "smooth" });
  }, [messages]);

  const send = useCallback(async () => {
    const text = input.trim();
    if (!text || busy) return;
    setInput("");
    const next: Msg[] = [...messages, { role: "user", content: text }];
    setMessages(next);
    setBusy(true);
    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: next }),
      });
      const data = await res.json();
      if (data.error) throw new Error(data.error);
      setMessages((prev) => [...prev, { role: "assistant", content: data.message }]);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        { role: "assistant", content: `Sorry, I hit an error: ${err instanceof Error ? err.message : "something went wrong"}` },
      ]);
    } finally {
      setBusy(false);
      inputRef.current?.focus();
    }
  }, [input, busy, messages]);

  const handleKey = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      send();
    }
  };

  return (
    <div className="flex h-full flex-col">
      <div className="flex items-center gap-2.5 border-b border-[var(--hairline)] px-4 py-3">
        <Scrybe size={32} expression="curious" />
        <div className="flex-1">
          <div className="text-[13px] font-medium text-[var(--ink)]">Scrybe AI</div>
          <div className="mono-label text-[10px] text-[var(--ink-faint)]">reading companion</div>
        </div>
        {onClose && (
          <button onClick={onClose} aria-label="Close chat" className="text-[var(--ink-mute)] hover:text-[var(--ink)]">
            <X size={14} />
          </button>
        )}
      </div>

      <div ref={listRef} className="scroll-thin flex-1 space-y-3 overflow-y-auto px-3 py-4">
        {messages.map((m, i) => (
          <div key={i} className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}>
            <div
              className={`max-w-[90%] rounded-[10px] px-3 py-2 text-[13px] leading-relaxed ${
                m.role === "user"
                  ? "bg-[var(--terracotta)] text-white"
                  : "border border-[var(--hairline)] bg-[var(--cream)] text-[var(--ink)]"
              }`}
            >
              {m.content}
            </div>
          </div>
        ))}
        {busy && (
          <div className="flex justify-start">
            <div className="flex items-center gap-1.5 rounded-[10px] border border-[var(--hairline)] bg-[var(--cream)] px-3 py-2 text-[13px] text-[var(--ink-mute)]">
              <Loader2 size={12} className="animate-spin" />
              Scrybe is thinking…
            </div>
          </div>
        )}
      </div>

      <div className="border-t border-[var(--hairline)] p-3">
        <div className="flex items-end gap-2">
          <textarea
            ref={inputRef}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKey}
            rows={1}
            placeholder="Ask Scrybe anything…"
            className="ctl max-h-[120px] min-h-[36px] flex-1 resize-none px-3 py-2 text-[13px] outline-none"
            disabled={busy}
          />
          <button
            onClick={send}
            disabled={!input.trim() || busy}
            className="flex h-[36px] w-[36px] shrink-0 items-center justify-center rounded-[8px] bg-[var(--terracotta)] text-white disabled:opacity-40"
          >
            <Send size={14} />
          </button>
        </div>
      </div>
    </div>
  );
}
