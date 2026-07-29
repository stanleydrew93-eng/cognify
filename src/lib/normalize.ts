import type { AdaptOptions, Mode } from "./types";

const MODES: Mode[] = ["adapt", "summarize", "expand", "translate", "ask"];

export function normalize(body: Partial<AdaptOptions>): AdaptOptions {
  return {
    mode: MODES.includes(body.mode as Mode) ? (body.mode as Mode) : "adapt",
    text: String(body.text ?? "").slice(0, 60000),
    grade: String(body.grade ?? "g7-8"),
    audience: String(body.audience ?? "middle"),
    language: String(body.language ?? "en"),
    lock: (["strict", "balanced", "relaxed"] as const).includes(body.lock as never)
      ? (body.lock as AdaptOptions["lock"])
      : "balanced",
    tone: String(body.tone ?? "Plain"),
    persona: String(body.persona ?? "scrybe"),
    instructions: String(body.instructions ?? ""),
    question: body.question ? String(body.question).slice(0, 2000) : undefined,
  };
}
