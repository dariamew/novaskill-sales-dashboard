import { matchesSecret } from "../../../../lib/bot/config";
import { registerTelegramWebhook } from "../../../../lib/bot/telegram";

export const runtime = "nodejs";
export const maxDuration = 60;
export const dynamic = "force-dynamic";

const noStore = { "cache-control": "no-store" };

export function GET() {
  if (!process.env.TELEGRAM_SETUP_SECRET) return new Response("Not found", { status: 404, headers: noStore });
  return new Response(`<!doctype html><html lang="ru"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Настройка Telegram NovaSkill</title></head><body style="font:16px system-ui;max-width:440px;margin:48px auto;padding:16px"><h1>Регистрация webhook</h1><p>Введите временный ключ настройки. Токен бота хранится на сервере.</p><form method="post"><label for="secret">Ключ настройки</label><br><input id="secret" name="secret" type="password" autocomplete="off" required style="width:100%;margin:12px 0;padding:8px;box-sizing:border-box"><button type="submit" style="padding:8px 16px">Подключить Telegram</button></form></body></html>`, {
    headers: { ...noStore, "content-type": "text/html; charset=utf-8", "x-content-type-options": "nosniff" },
  });
}

export async function POST(request: Request) {
  const setupSecret = process.env.TELEGRAM_SETUP_SECRET;
  if (!setupSecret) return new Response("Not found", { status: 404, headers: noStore });

  let value: FormDataEntryValue | null;
  try {
    value = (await request.formData()).get("secret");
  } catch {
    return Response.json({ ok: false }, { status: 400, headers: noStore });
  }
  if (!matchesSecret(typeof value === "string" ? value : null, setupSecret)) {
    return Response.json({ ok: false }, { status: 403, headers: noStore });
  }

  const token = process.env.TELEGRAM_BOT_TOKEN;
  const webhookSecret = process.env.TELEGRAM_WEBHOOK_SECRET;
  if (!token || !webhookSecret) return Response.json({ ok: false }, { status: 503, headers: noStore });

  try {
    const info = await registerTelegramWebhook(token, webhookSecret);
    return Response.json({ ok: true, ...info }, { headers: noStore });
  } catch {
    console.error("telegram_webhook_registration_failed");
    return Response.json({ ok: false, error: "registration_failed" }, { status: 503, headers: noStore });
  }
}
