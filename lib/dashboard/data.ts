export const report = {
  company: "NovaSkill",
  period: "Июнь — август 2026",
  source: "Условные CRM, телефония и платформа курса",
  sourceUrl: "https://docs.google.com/document/d/16hpFsfGvCshvciyXi9YDTtH08Ld8LyjvkUxwPNRaM44/edit?tab=t.0",
} as const;

export const monthlyData = [
  { id: "june", label: "Июнь", shortLabel: "Июн", warm: 92, hot: 9 },
  { id: "july", label: "Июль", shortLabel: "Июл", warm: 127, hot: 14 },
  { id: "august", label: "Август", shortLabel: "Авг", warm: 176, hot: 18 },
] as const;

export type Month = (typeof monthlyData)[number]["id"];
export const defaultMonth: Month = "august";

export const launchData = {
  averageWarm: 420,
  peakWarm: 690,
  peakHot: 86,
  peakDays: 2,
} as const;

export const operations = {
  eveningShare: 64,
  eveningStart: "18:30",
  eveningEnd: "22:30",
  workingDays: 7,
  medianFirstTouchMinutes: 520,
  response15Minutes: 6,
  response3WorkHours: 34,
  automationFirst: 65,
} as const;

export const outsourcing = {
  headcount: 12,
  averageShift: 9.2,
  callAttempts: 96,
  messages: 118,
  phoneMinutes: 128,
  activityHours: 6.2,
} as const;

export const funnel = {
  base: 100,
  stages: [
    { id: "dialogue", label: "Начали диалог", warm: 64, hot: 82 },
    { id: "order", label: "Оформили заказ / внесли деньги", warm: 18, hot: 61 },
    { id: "paid", label: "Полностью оплатили за 14 дней", warm: 7, hot: 43 },
  ],
  segments: [
    { id: "warm", label: "Тёплые контакты" },
    { id: "hot", label: "Горячие заявки" },
  ],
} as const;

export type FunnelSegment = (typeof funnel.segments)[number]["id"];

export const staffingAssumptions = {
  requiredHoursPerDay: 48,
  usefulHoursPerShift: 7,
  workingDaysPerWeek: operations.workingDays,
  shiftsPerWeek: 6,
  shiftsFiveTwo: 5,
  reserveRate: 0.2,
  minManagers: 1,
  maxManagers: 16,
} as const;
