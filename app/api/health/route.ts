import { NextResponse } from "next/server";
import { isAdminConfigured } from "@/lib/auth";
import { getLeadStore } from "@/lib/storage";

export function GET() {
  return NextResponse.json(
    {
      status: "ok",
      ai: process.env.OPENAI_API_KEY ? "configured" : "demo",
      storage: getLeadStore().mode,
      automation: process.env.N8N_WEBHOOK_URL ? "configured" : "optional",
      crmProtection: isAdminConfigured() ? "configured" : "demo",
    },
    { headers: { "Cache-Control": "no-store" } },
  );
}
