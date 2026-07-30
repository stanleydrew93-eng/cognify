import { NextResponse } from "next/server";
import { runOnce } from "@/lib/ai.server";
import { normalize } from "@/lib/normalize";
import type { AdaptOptions } from "@/lib/types";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as Partial<AdaptOptions>;
    const options = normalize(body);
    if (!options.text.trim()) {
      return NextResponse.json({ error: "Source text is required." }, { status: 400 });
    }
    const controller = new AbortController();
    req.signal.addEventListener("abort", () => controller.abort(), { once: true });
    const result = await runOnce(options, controller.signal);
    return NextResponse.json(result);
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Adaptation failed." },
      { status: 500 },
    );
  }
}
