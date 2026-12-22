import { botUsername, webhookUrl } from "./config";

export async function callTelegram(token: string, method: string, body: Record<string, unknown> = {}) {
  const response = await fetch(`https://api.telegram.org/bot${token}/${method}`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(10_000),
  });
  const payload = await response.json();
  if (!response.ok || payload?.ok !== true) throw new Error("telegram_request_failed");
  return payload.result;
}

export async function sendTelegramMessage(token: string, chatId: number, text: string) {
  await callTelegram(token, "sendMessage", { chat_id: chatId, text });
}

export async function registerTelegramWebhook(token: string, webhookSecret: string) {
  const bot = await callTelegram(token, "getMe");
  if (bot?.username?.toLowerCase() !== botUsername) throw new Error("unexpected_bot_username");

  await callTelegram(token, "setWebhook", {
    url: webhookUrl,
    secret_token: webhookSecret,
    allowed_updates: ["message"],
    max_connections: 1,
  });
  const info = await callTelegram(token, "getWebhookInfo");
  if (info?.url !== webhookUrl) throw new Error("webhook_url_mismatch");
  return { username: botUsername, url: webhookUrl, pendingUpdateCount: info.pending_update_count };
}
