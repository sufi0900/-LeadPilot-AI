import { describe, expect, it } from "vitest";
import { generateAvailableSlots, isExplicitBookingConfirmation } from "@/lib/slots";

describe("appointment slots", () => {
  it("does not return a booked start", () => {
    const from = new Date("2026-08-24T05:00:00.000Z");
    const firstPass = generateAvailableSlots([], 2, from);
    const secondPass = generateAvailableSlots([firstPass[0].startsAt], 2, from);
    expect(secondPass.map((slot) => slot.startsAt)).not.toContain(firstPass[0].startsAt);
  });

  it("requires explicit booking language", () => {
    expect(isExplicitBookingConfirmation("Yes, please book that time")).toBe(true);
    expect(isExplicitBookingConfirmation("What time is available?")).toBe(false);
  });
});
