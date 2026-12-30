import { describe, expect, it } from "vitest";
import { createAdminToken, isValidAdminToken } from "@/lib/admin-token";
import { buildCalendar, formatDate, splitLinks } from "@/lib/format";
import { validateEvent, validateName } from "@/lib/validation";

function formOf(values: Record<string, string>): FormData {
  const form = new FormData();
  for (const [field, value] of Object.entries(values)) form.set(field, value);
  return form;
}

const validEvent = {
  groupName: "Group",
  title: "Doubles",
  eventDate: "2027-01-05",
  startTime: "19:00",
  endTime: "21:00",
  venueName: "Gym",
  venueAddress: "1 Main St",
  maxPlayers: "16",
};

describe("organizer login token", () => {
  const token = createAdminToken(2000, "secret");

  it("is valid until it expires", () => {
    expect(isValidAdminToken(token, "secret", 1999)).toBe(true);
    expect(isValidAdminToken(token, "secret", 2000)).toBe(false);
  });

  it("can't be forged", () => {
    const signature = token.split(".")[1];
    expect(isValidAdminToken(`9999.${signature}`, "secret", 1000)).toBe(false);
    expect(isValidAdminToken(token, "other-secret", 1000)).toBe(false);
    expect(isValidAdminToken("junk", "secret", 1000)).toBe(false);
  });
});

describe("validation", () => {
  it("trims names and rejects empty or very long ones", () => {
    expect(validateName(formOf({ name: "  Ann " }))).toEqual({ ok: true, value: "Ann" });
    expect(validateName(formOf({ name: "   " })).ok).toBe(false);
    expect(validateName(formOf({ name: "a".repeat(81) })).ok).toBe(false);
  });

  it("accepts a complete session", () => {
    expect(validateEvent(formOf(validEvent)).ok).toBe(true);
  });

  it.each([
    ["title", " "],
    ["eventDate", "2027-02-30"],
    ["startTime", "25:00"],
    ["maxPlayers", "0"],
    ["maxPlayers", "2.5"],
    ["maxPlayers", "many"],
  ])("rejects %s = %j", (field, value) => {
    expect(validateEvent(formOf({ ...validEvent, [field]: value })).ok).toBe(false);
  });
});

describe("formatting", () => {
  it("writes the date in words", () => {
    expect(formatDate("2027-01-05")).toBe("Tuesday, January 5, 2027");
  });

  it("finds links and leaves the punctuation after them alone", () => {
    expect(splitLinks("Pay at https://example.com/a. Thanks")).toEqual([
      { type: "text", value: "Pay at " },
      { type: "link", value: "https://example.com/a" },
      { type: "text", value: ". Thanks" },
    ]);
  });

  it("escapes special characters in calendar files", () => {
    const calendar = buildCalendar(
      {
        id: 1,
        publicCode: "abc",
        groupName: "Group",
        title: "Doubles, mixed",
        eventDate: "2027-01-05",
        startTime: "19:00",
        endTime: "21:00",
        venueName: "Gym",
        venueAddress: "1 Main St",
        maxPlayers: 16,
        courtNumbers: "",
        notes: "Line one\r\nLine two",
      },
      new Date("2027-01-01T08:30:00.000Z"),
    );
    expect(calendar).toContain("DTSTAMP:20270101T083000Z\r\n");
    expect(calendar).toContain("DTSTART:20270105T190000\r\n");
    expect(calendar).toContain("SUMMARY:Doubles\\, mixed\r\n");
    expect(calendar).toContain("DESCRIPTION:Line one\\nLine two\r\n");
  });
});
