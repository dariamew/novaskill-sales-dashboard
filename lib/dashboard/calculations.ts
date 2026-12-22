import { monthlyData, staffingAssumptions, type Month } from "./data";

export function percentChange(value: number, baseline: number) {
  return ((value - baseline) / baseline) * 100;
}

export function monthlyMetrics(month: Month) {
  const selected = monthlyData.find((entry) => entry.id === month)!;
  const first = monthlyData[0];

  return {
    ...selected,
    warmGrowth: percentChange(selected.warm, first.warm),
    hotGrowth: percentChange(selected.hot, first.hot),
    warmPerHot: selected.warm / selected.hot,
  };
}

export type ShiftStatus = "deficit" | "balance" | "reserve";

export function calculateStaffing() {
  const {
    requiredHoursPerDay,
    usefulHoursPerShift,
    workingDaysPerWeek,
    shiftsPerWeek,
    shiftsFiveTwo,
    reserveRate,
  } = staffingAssumptions;

  const managersEquivalent = requiredHoursPerDay / usefulHoursPerShift;
  const dailyManagers = Math.ceil(managersEquivalent);
  const weeklyHours = requiredHoursPerDay * workingDaysPerWeek;
  const weeklyShifts = dailyManagers * workingDaysPerWeek;
  const sixDayEquivalent = weeklyHours / (usefulHoursPerShift * shiftsPerWeek);
  const sixDayStaff = Math.ceil(weeklyShifts / shiftsPerWeek);
  const fiveTwoStaff = Math.ceil(weeklyShifts / shiftsFiveTwo);
  const reserveStaff = Math.ceil(fiveTwoStaff * (1 + reserveRate));

  return {
    managersEquivalent,
    dailyManagers,
    weeklyHours,
    weeklyShifts,
    sixDayEquivalent,
    sixDayStaff,
    fiveTwoStaff,
    reserveStaff,
    additionalStaff: reserveStaff - fiveTwoStaff,
  };
}

export function calculateShift(managers: number) {
  const { requiredHoursPerDay, usefulHoursPerShift, minManagers, maxManagers } =
    staffingAssumptions;

  if (!Number.isInteger(managers) || managers < minManagers || managers > maxManagers) {
    throw new RangeError(`Число менеджеров должно быть от ${minManagers} до ${maxManagers}`);
  }

  const { dailyManagers } = calculateStaffing();
  const capacity = managers * usefulHoursPerShift;
  const status: ShiftStatus =
    managers < dailyManagers ? "deficit" : managers === dailyManagers ? "balance" : "reserve";

  return {
    managers,
    loadPerManager: requiredHoursPerDay / managers,
    capacity,
    margin: capacity - requiredHoursPerDay,
    utilization: (requiredHoursPerDay / capacity) * 100,
    status,
  };
}

export function formatNumber(value: number, maximumFractionDigits = 1) {
  return new Intl.NumberFormat("ru-RU", { maximumFractionDigits }).format(value);
}

export function formatSigned(value: number, maximumFractionDigits = 1) {
  const sign = value > 0 ? "+" : value < 0 ? "−" : "";
  return `${sign}${formatNumber(Math.abs(value), maximumFractionDigits)}`;
}

export function formatDuration(minutes: number) {
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  return `${hours} ч ${rest} мин`;
}
