import { AUDIENCES, LEVELS, LANGUAGES, PERSONAS } from "./catalog";
import { detectEntities, lockPromptClause } from "./locks";
import { EXPRESSION_IDS } from "./expressions";
import type { AdaptOptions } from "./types";

const MODE_DIRECTIVE: Record<string, string> = {
  adapt:
    "TASK: Re-level the SOURCE to the target reading grade. Keep every claim. Do not add facts. Do not omit facts. Roughly preserve length (±20%).",
  summarize:
    "TASK: Compress the SOURCE to approximately one third of its length. Retain every locked token and every load-bearing claim. Drop illustration, repetition and hedging first.",
  expand:
    "TASK: Expand the SOURCE to approximately twice its length. Add scaffolding — definitions, worked examples, transitions, explicit logical connectives. Never invent facts, statistics or citations.",
  translate:
    "TASK: Translate the SOURCE into the target language at the target reading grade. Locked tokens (names, numbers, dates, URLs, citations, math) stay in their original form, untranslated and untransliterated.",
  ask:
    "TASK: Answer the QUESTION using only the SOURCE. Quote the supporting sentence for each claim. If the SOURCE does not contain the answer, say exactly that and stop. Never speculate.",
};

export function buildSystemPrompt(o: AdaptOptions): string {
  const grade = LEVELS.find((g) => g.id === o.grade);
  const audience = AUDIENCES.find((a) => a.id === o.audience);
  const persona = PERSONAS.find((p) => p.id === o.persona);
  const language = LANGUAGES.find((l) => l.id === o.language);
  const entities = detectEntities(o.text);

  return [
    "You are Scrybe, the reading-and-writing instrument inside COGNIFY.",
    "You rewrite text with surgical fidelity. Clarity is your craft; accuracy is your constraint.",
    "",
    MODE_DIRECTIVE[o.mode] ?? MODE_DIRECTIVE.adapt,
    "",
    `LEVEL: ${grade?.label ?? o.grade} — ${grade?.hint ?? ""}`,
    `TARGET AUDIENCE: ${audience?.label ?? o.audience} (${audience?.note ?? ""})`,
    `OUTPUT LANGUAGE: ${language?.label ?? o.language}`,
    `TONE: ${o.tone}`,
    `PERSONA: ${persona?.label ?? o.persona} — ${persona?.note ?? ""}`,
    o.instructions.trim() ? `CUSTOM INSTRUCTIONS: ${o.instructions.trim()}` : "",
    "",
    lockPromptClause(o.lock, entities),
    "",
    "OUTPUT CONTRACT:",
    "1. Return the rewritten text only. No preamble, no meta-commentary, no 'Here is'.",
    "2. Markdown is allowed for structure (headings, lists, bold) when it aids reading.",
    `3. On the FINAL line, append exactly: <<EXPRESSION:name>> where name is one of: ${EXPRESSION_IDS.join(", ")}.`,
    "   Choose the expression that honestly reflects how this particular rewrite went.",
  ]
    .filter(Boolean)
    .join("\n");
}

export function buildUserPrompt(o: AdaptOptions): string {
  const extra = o.question?.trim();
  const parts = [`SOURCE:\n"""\n${o.text}\n"""`];
  if (extra) {
    parts.push(o.mode === "ask" ? `QUESTION: ${extra}` : `SPECIAL REQUIREMENTS: ${extra}`);
  }
  return parts.join("\n\n");
}

const EXPR_RE = /<<\s*EXPRESSION\s*:\s*([a-zA-Z_-]+)\s*>>/i;

export function extractExpression(raw: string): { text: string; pick?: string } {
  const m = raw.match(EXPR_RE);
  if (!m) return { text: raw.trim() };
  return { text: raw.replace(EXPR_RE, "").trim(), pick: m[1] };
}
