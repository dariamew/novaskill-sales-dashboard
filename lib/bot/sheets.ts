export type SaveStatus = "inserted" | "duplicate";

export async function saveEmail(webAppUrl: string, sharedSecret: string, email: string, updateId: number): Promise<SaveStatus> {
  const response = await fetch(webAppUrl, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ secret: sharedSecret, email, updateId: String(updateId) }),
    redirect: "follow",
    signal: AbortSignal.timeout(30_000),
  });
  const payload = await response.json();
  if (!response.ok || payload?.ok !== true || (payload.status !== "inserted" && payload.status !== "duplicate")) {
    throw new Error("sheet_write_failed");
  }
  return payload.status;
}
