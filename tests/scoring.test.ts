import { describe, expect, it } from "vitest";
import { calculateLeadScore } from "@/lib/scoring";
import { createBlankLead } from "@/lib/utils";

describe("lead scoring", () => {
  it("starts at zero without qualification evidence", () => {
    const lead = createBlankLead("2c2aa6d7-bc7f-474a-bbc9-1259f16b9bbf");
    expect(calculateLeadScore(lead).score).toBe(0);
  });

  it("scores a high-intent corporate lead from deterministic fields", () => {
    const lead = {
      ...createBlankLead("4a18c812-42e3-4e09-a202-798f63361396"),
      name: "Ayesha Rahman",
      email: "ayesha@example.com",
      phone: "+92 300 0000000",
      company: "Northstar Foods",
      serviceInterest: "corporate-training" as const,
      primaryGoal: "Improve team leadership communication.",
      timeline: "Within 30 days",
      teamSize: 42,
      budget: "Approved after proposal",
      nextAction: "Book appointment",
    };
    const result = calculateLeadScore(lead);
    expect(result.score).toBe(93);
    expect(result.temperature).toBe("hot");
    expect(result.breakdown).toEqual({ contact: 20, fit: 20, urgency: 16, scale: 17, intent: 20 });
  });

  it("does not require a team size for an individual-service fit", () => {
    const lead = {
      ...createBlankLead("148441bf-763c-4d9b-b1c3-91306ba70c9e"),
      serviceInterest: "course-guidance" as const,
      primaryGoal: "Compare professional learning programs.",
    };
    expect(calculateLeadScore(lead).breakdown.scale).toBe(15);
  });
});
