import { describe, expect, it } from "vitest";
import { calculateShift, calculateStaffing, monthlyMetrics } from "../lib/dashboard/calculations";
import { funnel, monthlyData } from "../lib/dashboard/data";

describe("месячная динамика", () => {
  it("переключает исходные KPI и рассчитывает рост относительно июня", () => {
    expect(monthlyMetrics("june")).toMatchObject({ warm: 92, hot: 9, warmGrowth: 0, hotGrowth: 0 });
    expect(monthlyMetrics("july")).toMatchObject({ warm: 127, hot: 14 });
    const august = monthlyMetrics("august");
    expect(august.warm).toBe(176);
    expect(august.hot).toBe(18);
    expect(august.warmGrowth).toBeCloseTo(91.3043, 3);
    expect(august.hotGrowth).toBe(100);
    expect(august.warmPerHot).toBeCloseTo(9.78, 2);
  });

  it("содержит три месяца и исходную воронку на 100 контактов", () => {
    expect(monthlyData).toHaveLength(3);
    expect(funnel.base).toBe(100);
    expect(funnel.stages.map((stage) => stage.warm)).toEqual([64, 18, 7]);
    expect(funnel.stages.map((stage) => stage.hot)).toEqual([82, 61, 43]);
  });
});

describe("штат", () => {
  it("различает эквивалент полезных часов и целочисленное расписание", () => {
    expect(calculateStaffing()).toMatchObject({
      dailyManagers: 7,
      weeklyHours: 336,
      weeklyShifts: 49,
      sixDayEquivalent: 8,
      sixDayStaff: 9,
      fiveTwoStaff: 10,
      reserveStaff: 12,
      additionalStaff: 2,
    });
  });

  it.each([
    [1, 48, 7, -41, "deficit"],
    [6, 8, 42, -6, "deficit"],
    [7, 48 / 7, 49, 1, "balance"],
    [8, 6, 56, 8, "reserve"],
    [12, 4, 84, 36, "reserve"],
    [16, 3, 112, 64, "reserve"],
  ] as const)("проверяет сценарий с %i менеджерами", (managers, load, capacity, margin, status) => {
    expect(calculateShift(managers)).toEqual({
      managers,
      loadPerManager: load,
      capacity,
      margin,
      utilization: 48 / capacity * 100,
      status,
    });
  });

  it.each([0, -1, 6.5, 17, NaN, Infinity])("отклоняет сценарий %s", (managers) => {
    expect(() => calculateShift(managers)).toThrow(RangeError);
  });
});
