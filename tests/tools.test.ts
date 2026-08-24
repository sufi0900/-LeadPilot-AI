import { describe, expect, it } from "vitest";
import { executeAgentTool, type AgentToolContext } from "@/lib/agent/tools";
import { generateAvailableSlots } from "@/lib/slots";
import { MemoryLeadStore } from "@/lib/storage/memory";
import { createBlankLead } from "@/lib/utils";

function context(lastUserMessage: string): AgentToolContext {
  const id = crypto.randomUUID();
  return {
    lead: createBlankLead(id),
    store: new MemoryLeadStore(),
    lastUserMessage,
    availableSlots: generateAvailableSlots([], 1, new Date("2026-08-24T05:00:00.000Z")),
    appointment: null,
    events: [],
  };
}

describe("agent tool boundaries", () => {
  it("rejects booking without explicit visitor confirmation", async () => {
    const current = context("What times are available?");
    const output = JSON.parse(
      await executeAgentTool(
        "confirm_appointment",
        JSON.stringify({
          slot_id: current.availableSlots[0].id,
          contact_name: "Ayesha Rahman",
          email: "ayesha@example.com",
          notes: null,
        }),
        current,
      ),
    ) as { success: boolean };
    expect(output.success).toBe(false);
    expect(current.appointment).toBeNull();
  });

  it("persists extracted lead facts and recalculates score", async () => {
    const current = context("We need training for our team.");
    await executeAgentTool(
      "update_lead",
      JSON.stringify({
        name: "Ayesha Rahman",
        email: "ayesha@example.com",
        phone: null,
        company: "Northstar Foods",
        service_interest: "corporate-training",
        team_size: 42,
        budget: null,
        timeline: "Within 30 days",
        primary_goal: "Improve leadership communication.",
      }),
      current,
    );
    expect(current.lead.score).toBeGreaterThan(60);
    expect(current.lead.recommendedService).toBe("Corporate Training");
    expect(await current.store.getLead(current.lead.id)).not.toBeNull();
  });
});
