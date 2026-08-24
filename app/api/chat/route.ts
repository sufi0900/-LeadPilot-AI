import { NextResponse } from "next/server";
import { runDemoAgent } from "@/lib/agent/demo";
import { runLiveAgent } from "@/lib/agent/runner";
import { applyLeadScore } from "@/lib/scoring";
import { chatRequestSchema } from "@/lib/schemas";
import { checkRateLimit, requestIp } from "@/lib/rate-limit";
import { getLeadStore } from "@/lib/storage";
import type { ChatMessage } from "@/lib/types";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const rate = checkRateLimit(`chat:${requestIp(request)}`, 24, 60_000);
  if (!rate.allowed) {
    return NextResponse.json(
      { error: "Too many messages. Please wait a moment and try again." },
      { status: 429, headers: { "Retry-After": "60" } },
    );
  }

  try {
    const body = await request.json();
    const parsed = chatRequestSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "The message or session data was invalid." },
        { status: 400 },
      );
    }

    const store = getLeadStore();
    const existing = await store.getLead(parsed.data.sessionId);
    const safeRequest = {
      ...parsed.data,
      lead: existing ??
        applyLeadScore({
          ...parsed.data.lead,
          id: parsed.data.sessionId,
          sessionId: parsed.data.sessionId,
        }),
    };

    let result;
    if (process.env.OPENAI_API_KEY) {
      try {
        result = await runLiveAgent(safeRequest, store);
      } catch (error) {
        console.error("Live agent failed; using guarded demo agent.", error);
        result = await runDemoAgent(safeRequest, store);
      }
    } else {
      result = await runDemoAgent(safeRequest, store);
    }

    const now = new Date().toISOString();
    const messages: ChatMessage[] = [
      { id: crypto.randomUUID(), role: "user", content: parsed.data.message, createdAt: now },
      {
        id: crypto.randomUUID(),
        role: "assistant",
        content: result.reply,
        createdAt: new Date().toISOString(),
      },
    ];
    await store.appendMessages(result.lead.id, messages);

    return NextResponse.json(result, {
      headers: {
        "Cache-Control": "no-store",
        "X-RateLimit-Remaining": String(rate.remaining),
      },
    });
  } catch (error) {
    console.error("Chat route error", error);
    return NextResponse.json(
      { error: "The agent could not process this message. Please try again." },
      { status: 500 },
    );
  }
}
