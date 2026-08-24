import { NextRequest, NextResponse } from "next/server";
import {
  ADMIN_COOKIE,
  adminCookieOptions,
  createAdminToken,
  isAdminConfigured,
} from "@/lib/auth";
import { checkRateLimit, requestIp } from "@/lib/rate-limit";
import { loginSchema } from "@/lib/schemas";

export async function POST(request: NextRequest) {
  const rate = checkRateLimit(`login:${requestIp(request)}`, 8, 10 * 60_000);
  if (!rate.allowed) {
    return NextResponse.json({ error: "Too many attempts. Try again later." }, { status: 429 });
  }
  const parsed = loginSchema.safeParse(await request.json());
  if (!parsed.success) return NextResponse.json({ error: "Password is required." }, { status: 400 });
  if (isAdminConfigured() && parsed.data.password !== process.env.ADMIN_PASSWORD) {
    return NextResponse.json({ error: "Incorrect password." }, { status: 401 });
  }
  const response = NextResponse.json({ success: true });
  response.cookies.set(ADMIN_COOKIE, createAdminToken(), adminCookieOptions());
  return response;
}
