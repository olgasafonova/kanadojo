import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { createRecord, isDue, review } from "./sm2";

describe("sm2 dates use the local calendar day", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    // 00:30 CEST on 15-06-2026 is still 14-06-2026 in UTC.
    vi.setSystemTime(new Date(2026, 5, 15, 0, 30));
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("creates a record due today", () => {
    expect(createRecord("あ").nextReview).toBe("2026-06-15");
  });

  it("treats a record due today as due just after midnight", () => {
    const record = { ...createRecord("あ"), nextReview: "2026-06-15" };
    expect(isDue(record)).toBe(true);
  });

  it("schedules a wrong answer for tomorrow", () => {
    expect(review(createRecord("あ"), 0).nextReview).toBe("2026-06-16");
  });

  it("schedules across the spring DST change by calendar days", () => {
    // Clocks go forward on 29-03-2026 in Copenhagen.
    vi.setSystemTime(new Date(2026, 2, 29, 0, 30));
    expect(review(createRecord("あ"), 1).nextReview).toBe("2026-03-30");
  });
});
