type AutomationEvent = {
  event: "lead.qualified" | "appointment.created" | "lead.handoff";
  occurredAt: string;
  data: unknown;
};

export async function emitAutomationEvent(payload: AutomationEvent) {
  const url = process.env.N8N_WEBHOOK_URL;
  if (!url) return { delivered: false, reason: "not_configured" as const };

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 3_500);
  try {
    const response = await fetch(url, {
      method: "POST",
      headers: {
        "content-type": "application/json",
        ...(process.env.N8N_WEBHOOK_SECRET
          ? { "x-leadpilot-secret": process.env.N8N_WEBHOOK_SECRET }
          : {}),
      },
      body: JSON.stringify(payload),
      signal: controller.signal,
    });
    return { delivered: response.ok, status: response.status };
  } catch {
    return { delivered: false, reason: "request_failed" as const };
  } finally {
    clearTimeout(timeout);
  }
}
