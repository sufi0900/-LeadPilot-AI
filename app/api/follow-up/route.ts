import { NextRequest, NextResponse } from "next/server";
import OpenAI from "openai";
import { ADMIN_COOKIE, verifyAdminToken } from "@/lib/auth";
import { COMPANY, SERVICE_NAMES } from "@/lib/company";
import { followUpRequestSchema } from "@/lib/schemas";
import { getLeadStore } from "@/lib/storage";

export const runtime = "nodejs";

function fallbackMessage(
  name: string,
  service: string,
  channel: "email" | "whatsapp",
) {
  const greeting = channel === "email" ? `Hello ${name},` : `Hi ${name},`;
  return `${greeting}\n\nThank you for your interest in ${service}. Based on the details you shared, the next useful step is a short consultation with our team. Reply with a suitable time and we will coordinate it with you.\n\n${COMPANY.name}`;
}

export async function POST(request: NextRequest) {
  if (!verifyAdminToken(request.cookies.get(ADMIN_COOKIE)?.value)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const parsed = followUpRequestSchema.safeParse(await request.json());
  if (!parsed.success) return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  const lead = await getLeadStore().getLead(parsed.data.leadId);
  if (!lead) return NextResponse.json({ error: "Lead not found." }, { status: 404 });
  const service = lead.serviceInterest
    ? SERVICE_NAMES[lead.serviceInterest]
    : lead.recommendedService || "our services";

  if (!process.env.OPENAI_API_KEY) {
    return NextResponse.json({
      message: fallbackMessage(lead.name || "there", service, parsed.data.channel),
      mode: "demo",
    });
  }

  try {
    const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
    const response = await client.responses.create({
      model: process.env.OPENAI_MODEL || "gpt-5.6-luna",
      instructions:
        "Write a factual lead follow-up using only supplied CRM facts. Do not invent prices, promises, dates or outcomes. Keep it under 110 words and include one clear next action.",
      input: JSON.stringify({
        channel: parsed.data.channel,
        tone: parsed.data.tone,
        company: COMPANY.name,
        lead: {
          name: lead.name,
          company: lead.company,
          service,
          goal: lead.primaryGoal,
          timeline: lead.timeline,
          nextAction: lead.nextAction,
        },
      }),
      max_output_tokens: 220,
      store: false,
      reasoning: { effort: "low" },
      text: { verbosity: "low" },
    });
    return NextResponse.json({ message: response.output_text.trim(), mode: "live" });
  } catch (error) {
    console.error("Follow-up generation failed", error);
    return NextResponse.json({
      message: fallbackMessage(lead.name || "there", service, parsed.data.channel),
      mode: "demo",
    });
  }
}
