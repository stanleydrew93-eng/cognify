import { runStream } from "@/lib/ai.server";
import { normalize } from "@/lib/normalize";
import type { AdaptOptions } from "@/lib/types";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** SSE protocol: meta → delta* → done | error */
export async function POST(req: Request) {
  const body = (await req.json()) as Partial<AdaptOptions>;
  const options = normalize(body);
  const encoder = new TextEncoder();
  const controller = new AbortController();
  req.signal.addEventListener("abort", () => controller.abort(), { once: true });

  const stream = new ReadableStream({
    async start(ctl) {
      const send = (obj: unknown) => ctl.enqueue(encoder.encode(`data: ${JSON.stringify(obj)}\n\n`));
      try {
        if (!options.text.trim()) {
          send({ type: "error", message: "Source text is required." });
          ctl.close();
          return;
        }
        for await (const ev of runStream(options, controller.signal)) {
          send(ev);
        }
      } catch (err) {
        send({ type: "error", message: err instanceof Error ? err.message : "stream failed" });
      } finally {
        ctl.close();
      }
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "text/event-stream; charset=utf-8",
      "Cache-Control": "no-cache, no-transform",
      Connection: "keep-alive",
      "X-Accel-Buffering": "no",
    },
  });
}
