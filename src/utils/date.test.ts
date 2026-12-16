import { describe, expect, it } from "vitest";
import { localDateString } from "./date";

describe("test environment", () => {
  it("runs in Europe/Copenhagen so local and UTC dates differ near midnight", () => {
    expect(Intl.DateTimeFormat().resolvedOptions().timeZone).toBe(
      "Europe/Copenhagen",
    );
  });
});

describe("localDateString", () => {
  it("uses the local calendar day just after midnight", () => {
    // 00:30 CEST is 22:30 UTC on the previous day.
    expect(localDateString(new Date(2026, 5, 15, 0, 30))).toBe("2026-06-15");
  });

  it("uses the local calendar day just before midnight", () => {
    expect(localDateString(new Date(2026, 5, 15, 23, 59))).toBe("2026-06-15");
  });

  it("pads month and day to two digits", () => {
    expect(localDateString(new Date(2026, 0, 5, 12, 0))).toBe("2026-01-05");
  });
});
