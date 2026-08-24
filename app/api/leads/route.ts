import { NextRequest, NextResponse } from "next/server";
import { ADMIN_COOKIE, verifyAdminToken } from "@/lib/auth";
import { getLeadStore } from "@/lib/storage";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  if (!verifyAdminToken(request.cookies.get(ADMIN_COOKIE)?.value)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  try {
    const store = getLeadStore();
    const [leads, appointments] = await Promise.all([
      store.listLeads(),
      store.listAppointments(),
    ]);
    return NextResponse.json(
      { leads, appointments, mode: store.mode },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch (error) {
    console.error("List leads failed", error);
    return NextResponse.json({ error: "Could not load CRM data." }, { status: 500 });
  }
}
