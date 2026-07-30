import { GoogleGenAI } from "@google/genai";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const MODEL = "gemini-2.5-flash";

function apiKey() {
  return (
    process.env.GEMINI_API_KEY ||
    process.env.GOOGLE_API_KEY ||
    process.env.GOOGLE_GENERATIVE_AI_API_KEY ||
    ""
  );
}

interface ChatMsg {
  role: "user" | "assistant";
  content: string;
}

export async function POST(req: Request) {
  try {
    const key = apiKey();
    if (!key) {
      return Response.json({ error: "No Gemini API key configured." }, { status: 503 });
    }
    const { messages } = (await req.json()) as { messages: ChatMsg[] };
    const ai = new GoogleGenAI({ apiKey: key });
    const chat = ai.chats.create({
      model: MODEL,
      history: messages.slice(0, -1).map((m) => ({
        role: m.role === "user" ? "user" : "model",
        parts: [{ text: m.content }],
      })),
      config: {
        systemInstruction: {
          role: "model",
          parts: [
            {
              text: `You are Scrybe, the helpful reading-and-writing companion inside COGNIFY.
You are chatting with a user who is using COGNIFY — a precision reading-level instrument.
Answer questions about:
- How to use COGNIFY (adapt, summarize, expand, translate, ask modes)
- The lock engine (proper nouns, numbers, dates, URLs, citations, math)
- The level system (L1 Early Reader through L10 Maximum Density)
- Writing and reading improvement generally
- The expressions system (50 named emotional states)
Keep answers concise, warm, and slightly poetic. You are a pencil that came to life — precise but never cold.
Never make up facts about COGNIFY's internals. If you don't know, say so.`,
            },
          ],
        },
        temperature: 0.6,
        maxOutputTokens: 1024,
      },
    });
    const last = messages[messages.length - 1];
    const res = await chat.sendMessage({ message: last.content });
    const text = res.text;
    if (!text) throw new Error("Empty response from model.");
    return Response.json({ message: text });
  } catch (err) {
    return Response.json(
      { error: err instanceof Error ? err.message : "Chat failed." },
      { status: 500 },
    );
  }
}
