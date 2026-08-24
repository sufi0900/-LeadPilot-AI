import type { AppointmentSlot } from "@/lib/types";

const SLOT_HOURS = [11, 14, 16];
const PAKISTAN_OFFSET_HOURS = 5;

function slotLabel(startsAt: string) {
  return new Intl.DateTimeFormat("en-PK", {
    weekday: "short",
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
    timeZone: "Asia/Karachi",
  }).format(new Date(startsAt));
}

export function generateAvailableSlots(
  bookedStarts: string[],
  limit = 6,
  from = new Date(),
): AppointmentSlot[] {
  const booked = new Set(bookedStarts.map((value) => new Date(value).toISOString()));
  const slots: AppointmentSlot[] = [];
  const cursor = new Date(from);

  for (let dayOffset = 0; dayOffset < 14 && slots.length < limit; dayOffset += 1) {
    const date = new Date(
      Date.UTC(cursor.getUTCFullYear(), cursor.getUTCMonth(), cursor.getUTCDate() + dayOffset),
    );
    const pakistanDate = new Date(date.getTime() + PAKISTAN_OFFSET_HOURS * 60 * 60 * 1000);
    const weekday = pakistanDate.getUTCDay();
    if (weekday === 0) continue;

    for (const hour of SLOT_HOURS) {
      const start = new Date(
        Date.UTC(
          pakistanDate.getUTCFullYear(),
          pakistanDate.getUTCMonth(),
          pakistanDate.getUTCDate(),
          hour - PAKISTAN_OFFSET_HOURS,
          hour === 16 ? 30 : 0,
        ),
      );
      if (start.getTime() <= from.getTime() + 60 * 60 * 1000) continue;
      if (booked.has(start.toISOString())) continue;

      const end = new Date(start.getTime() + 30 * 60 * 1000);
      const startsAt = start.toISOString();
      slots.push({
        id: `slot_${startsAt}`,
        startsAt,
        endsAt: end.toISOString(),
        label: slotLabel(startsAt),
        timezone: "Asia/Karachi",
      });
      if (slots.length >= limit) break;
    }
  }

  return slots;
}

export function isExplicitBookingConfirmation(message: string) {
  return /\b(confirm|confirmed|book|schedule|yes|works for me|go ahead)\b/i.test(message);
}
