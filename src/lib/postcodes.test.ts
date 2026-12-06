import { describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import { looksLikePostcode } from "./postcodes";

describe("looksLikePostcode", () => {
  it("knows whole and partly typed UK postcodes", () => {
    for (const text of [
      "M90 1QX",
      "m901qx",
      "SK1 3UA",
      "SK1",
      "SK1 3",
      "SK13U",
      "EC1A 1BB",
      "W1A 0AX",
      " LS1 4DY ",
    ]) {
      expect(looksLikePostcode(text), text).toBe(true);
    }
  });

  it("leaves towns, streets and nonsense to the address search", () => {
    for (const text of [
      "Leeds",
      "Manchester Airport",
      "14 Wellington Road",
      "M90 1QXX",
      "123",
      "SK1 3UAB",
      "",
    ]) {
      expect(looksLikePostcode(text), text).toBe(false);
    }
  });
});
