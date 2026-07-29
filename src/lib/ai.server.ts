import { buildSystemPrompt, buildUserPrompt, extractExpression } from "./prompt";
import { resolveExpression } from "./expressions";
import { verifyLocks } from "./locks";
import { simulate, chunkStream } from "./simulate";
import type { AdaptOptions, AdaptResult } from "./types";

export type Tier = "gemini" | "sdk" | "simulation";

function apiKey() {
  return (
    process.env.GEMINI_API_KEY ||
    process.env.GOOGLE_API_KEY ||
    process.env.GOOGLE_GENERATIVE_AI_API_KEY ||
    ""
  );
}

const MODEL = "gemini-2.5-flash";

/* ---------------- Tier 1: Gemini ---------------- */
async function geminiStream(o: AdaptOptions, signal: AbortSignal): Promise<AsyncIterable<string> | null> {
  const key = apiKey();
  if (!key) return null;
  try {
    const { GoogleGenAI } = await import("@google/genai");
    const ai = new GoogleGenAI({ apiKey: key });
    const res = await ai.models.generateContentStream({
      model: MODEL,
      contents: buildUserPrompt(o),
      config: {
        systemInstruction: buildSystemPrompt(o),
        temperature: o.mode === "ask" ? 0.2 : 0.55,
        maxOutputTokens: 4096,
        abortSignal: signal,
      },
    });
    async function* iterate() {
      for await (const chunk of res) {
        const t = chunk.text;
        if (t) yield t;
      }
    }
    return iterate();
  } catch {
    return null;
  }
}

/* ---------------- Tier 2: z-ai-web-dev-sdk (server-only, optional) ---------------- */
async function zaiOnce(o: AdaptOptions): Promise<string | null> {
  try {
    // Resolved at runtime only — never bundled. Absent in most sandboxes.
    const dynamicRequire = eval("require") as (id: string) => unknown;
    const mod = dynamicRequire("z-ai-web-dev-sdk") as {
      create?: () => Promise<unknown>;
      default?: { create?: () => Promise<unknown> };
    };
    const factory = mod.create ?? mod.default?.create;
    if (!factory) return null;
    const client = (await factory()) as {
      chat: {
        completions: {
          create: (a: unknown) => Promise<{ choices: { message: { content?: string } }[] }>;
        };
      };
    };
    const completion = await client.chat.completions.create({
      messages: [
        { role: "system", content: buildSystemPrompt(o) },
        { role: "user", content: buildUserPrompt(o) },
      ],
      temperature: 0.5,
    });
    return completion.choices?.[0]?.message?.content ?? null;
  } catch {
    return null;
  }
}

export interface StreamEvent {
  type: "meta" | "delta" | "done" | "error";
  tier?: Tier;
  note?: string;
  value?: string;
  expression?: string;
  warnings?: string[];
  locks?: number;
  integrity?: number;
  message?: string;
}

export async function* runStream(o: AdaptOptions, signal: AbortSignal): AsyncGenerator<StreamEvent> {
  let tier: Tier = "simulation";
  let note: string | undefined;
  let raw = "";

  const gem = await geminiStream(o, signal);
  if (gem) {
    tier = "gemini";
    yield { type: "meta", tier, note: "Gemini 2.5 Flash · streaming" };
    try {
      for await (const delta of gem) {
        if (signal.aborted) return;
        raw += delta;
        yield { type: "delta", value: delta };
      }
    } catch (err) {
      if (!raw) {
        yield { type: "error", message: err instanceof Error ? err.message : "stream failed" };
        return;
      }
    }
  } else {
    const sdk = await zaiOnce(o);
    if (sdk) {
      tier = "sdk";
      note = "z-ai-web-dev-sdk (tier 2)";
      yield { type: "meta", tier, note };
      for (const piece of chunkStream(sdk)) {
        if (signal.aborted) return;
        raw += piece;
        yield { type: "delta", value: piece };
        await sleep(14);
      }
    } else {
      const sim = simulate(o);
      tier = "simulation";
      note = sim.note;
      yield { type: "meta", tier, note };
      const withExpr = `${sim.output}\n<<EXPRESSION:${sim.expression}>>`;
      for (const piece of chunkStream(withExpr)) {
        if (signal.aborted) return;
        raw += piece;
        yield { type: "delta", value: piece.replace(/<<EXPRESSION:[a-z]+>>/i, "") };
        await sleep(16);
      }
    }
  }

  const { text, pick } = extractExpression(raw);
  const report = verifyLocks(o.text, text, o.lock);
  yield {
    type: "done",
    tier,
    note,
    value: text,
    expression: resolveExpression(pick, text, o.mode),
    warnings: report.warnings,
    locks: report.entities.length,
    integrity: report.integrity,
  };
}

export async function runOnce(o: AdaptOptions, signal: AbortSignal): Promise<AdaptResult> {
  let out = "";
  let tier: Tier = "simulation";
  let expression = "focused";
  let warnings: string[] = [];
  let note: string | undefined;
  for await (const ev of runStream(o, signal)) {
    if (ev.type === "meta") {
      tier = ev.tier ?? tier;
      note = ev.note;
    }
    if (ev.type === "done") {
      out = ev.value ?? "";
      expression = ev.expression ?? expression;
      warnings = ev.warnings ?? [];
      tier = ev.tier ?? tier;
      note = ev.note ?? note;
    }
    if (ev.type === "error") throw new Error(ev.message);
  }
  return { output: out, expression, tier, note, warnings };
}

function sleep(ms: number) {
  return new Promise((r) => setTimeout(r, ms));
}
