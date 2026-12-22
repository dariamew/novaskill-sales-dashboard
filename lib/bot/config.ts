import { timingSafeEqual } from "node:crypto";

export const botUsername = "iloyou_novaskill2_bot";
export const webhookUrl = "https://novaskill-sales-dashboard.vercel.app/api/telegram/webhook";

export function matchesSecret(actual: string | null, expected: string | undefined): boolean {
  if (!actual || !expected) return false;
  const actualBytes = Buffer.from(actual);
  const expectedBytes = Buffer.from(expected);
  return actualBytes.length === expectedBytes.length && timingSafeEqual(actualBytes, expectedBytes);
}
