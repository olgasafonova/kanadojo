import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { getDueCount, getStreak, saveRecord, updateStreak } from "./progress";
import { createRecord } from "../srs/sm2";

function memoryStorage(): Storage {
  const data = new Map<string, string>();
  return {
    get length() {
      return data.size;
    },
    clear: () => data.clear(),
    getItem: (key) => data.get(key) ?? null,
    key: (index) => [...data.keys()][index] ?? null,
    removeItem: (key) => {
      data.delete(key);
    },
    setItem: (key, value) => {
      data.set(key, String(value));
    },
  };
}

function seedStreak(count: number, lastDate: string): void {
  localStorage.setItem(
    "kanadojo-progress",
    JSON.stringify({ records: {}, streak: { count, lastDate } }),
  );
}

describe("updateStreak uses local calendar days", () => {
  beforeEach(() => {
    vi.stubGlobal("localStorage", memoryStorage());
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  it("counts practice just after local midnight as the new day", () => {
    seedStreak(3, "2026-06-14");
    vi.setSystemTime(new Date(2026, 5, 15, 0, 30));

    updateStreak();

    expect(getStreak()).toEqual({ count: 4, lastDate: "2026-06-15" });
  });

  it("keeps the streak the morning after the spring DST change", () => {
    // 29-03-2026 has 23 hours in Copenhagen.
    seedStreak(5, "2026-03-29");
    vi.setSystemTime(new Date(2026, 2, 30, 0, 30));

    updateStreak();

    expect(getStreak()).toEqual({ count: 6, lastDate: "2026-03-30" });
  });

  it("keeps the streak the morning after the autumn DST change", () => {
    // 25-10-2026 has 25 hours in Copenhagen.
    seedStreak(2, "2026-10-25");
    vi.setSystemTime(new Date(2026, 9, 26, 0, 30));

    updateStreak();

    expect(getStreak()).toEqual({ count: 3, lastDate: "2026-10-26" });
  });

  it("resets the streak after a missed local day", () => {
    seedStreak(7, "2026-06-13");
    vi.setSystemTime(new Date(2026, 5, 15, 0, 30));

    updateStreak();

    expect(getStreak()).toEqual({ count: 1, lastDate: "2026-06-15" });
  });

  it("counts records due today just after local midnight", () => {
    vi.setSystemTime(new Date(2026, 5, 15, 0, 30));
    saveRecord({ ...createRecord("あ"), nextReview: "2026-06-15" });

    expect(getDueCount()).toBe(1);
  });
});
