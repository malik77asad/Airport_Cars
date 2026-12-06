import { describe, expect, it } from "vitest";

import { customerSchema, isCallablePhone } from "./booking";

const valid = { name: "Sam Taylor", phone: "07123 456789", email: "sam@example.com" };

function errorsFor(details: Record<string, unknown>) {
  const result = customerSchema.safeParse({ ...valid, ...details });
  return result.success ? [] : result.error.issues.map((issue) => issue.path.join("."));
}

describe("phone numbers the driver can ring", () => {
  it.each([
    "07123 456789",
    "07123456789",
    "(0161) 496 0000",
    "0161 496 0000",
    "+44 7123 456789",
    "+447123456789",
    "0044 7123 456789",
    "+1 212 555 0100",
    "+92 300 1234567",
    "+353 1 234 5678",
  ])("accepts %s", (phone) => {
    expect(isCallablePhone(phone)).toBe(true);
  });

  it.each([
    "",
    "123",
    "0000000000",
    "00000000000",
    "071234567890",
    "7123 456789",
    "+44 07123 456789",
    "+44 123",
    "+0 123 456 7890",
    "+1 234 567 890 123 456",
    "07123-ABC-789",
    "0712345678901234567890",
    "phone me",
  ])("refuses %s", (phone) => {
    expect(isCallablePhone(phone)).toBe(false);
  });
});

describe("customer details", () => {
  it("accepts real names in any alphabet", () => {
    for (const name of [
      "Sam Taylor",
      "Anne-Marie O'Neill",
      "José Núñez",
      "Zoë St. John",
      "محمد علی",
      "Li",
    ]) {
      expect(errorsFor({ name }), name).toEqual([]);
    }
  });

  it("refuses names that are not names", () => {
    for (const name of ["", " ", "A", "12345", "Sam2", "<script>", "-Sam", "x".repeat(81)]) {
      expect(errorsFor({ name }), name).toContain("name");
    }
  });

  it("accepts ordinary email addresses", () => {
    for (const email of [
      "sam@example.com",
      "sam.taylor+trip@mail.example.co.uk",
      "S@EXAMPLE.ORG",
    ]) {
      expect(errorsFor({ email }), email).toEqual([]);
    }
  });

  it("refuses broken email addresses", () => {
    for (const email of [
      "",
      "sam",
      "sam@",
      "@example.com",
      "sam@example",
      "sam@example.c",
      "sam@@example.com",
      "sam @example.com",
      "sam@example..com",
      "sam@.example.com",
      "sam@example.123",
    ]) {
      expect(errorsFor({ email }), email).toContain("email");
    }
  });

  it("takes flight numbers in the usual forms and refuses others", () => {
    for (const flightNumber of ["", "EZY1234", "ezy 1234", "BA123", "U21234", "FR 99", "LS1234A"]) {
      expect(errorsFor({ flightNumber }), flightNumber).toEqual([]);
    }
    for (const flightNumber of ["1234", "123", "E", "EZY", "EZY12345", "EZY-1234", "flight"]) {
      expect(errorsFor({ flightNumber }), flightNumber).toContain("flightNumber");
    }
  });

  it("keeps notes short", () => {
    expect(errorsFor({ notes: "x".repeat(400) })).toEqual([]);
    expect(errorsFor({ notes: "x".repeat(401) })).toContain("notes");
  });
});
