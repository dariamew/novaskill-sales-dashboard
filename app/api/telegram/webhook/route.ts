import { matchesSecret } from "../../../../lib/bot/config";
import { parseEmail } from "../../../../lib/bot/email";
import { saveEmail } from "../../../../lib/bot/sheets";
import { sendTelegramMessage } from "../../../../lib/bot/telegram";
import { readTelegramUpdate } from "../../../../lib/bot/update";

export const runtime = "nodejs";
export const maxDuration = 60;

const instructions = "Привет! Отправьте один тестовый email, например candidate+demo@example.com. Таблица доступна всем по ссылке, поэтому используйте вымышленные адреса.";
const invalidEmail = "Пожалуйста, отправьте один корректный тестовый email, например candidate+demo@example.com.";
const savedEmail = "Готово! Email сохранён в Google Таблицу NovaSkill.";

export async function POST(request: Request) {
  const secret = process.env.TELEGRAM_WEBHOOK_SECRET;
  if (!secret) return Response.json({ ok: false }, { status: 503 });
  if (!matchesSecret(request.headers.get("X-Telegram-Bot-Api-Secret-Token"), secret)) {
    return Response.json({ ok: false }, { status: 401 });
  }

  let payload: unknown;
  try {
    payload = await request.json();
  } catch {
    return Response.json({ ok: false }, { status: 400 });
  }
  const update = readTelegramUpdate(payload);
  if (!update) return Response.json({ ok: false }, { status: 400 });
  if (update.chatId === null) return Response.json({ ok: true });

  const token = process.env.TELEGRAM_BOT_TOKEN;
  const webAppUrl = process.env.APPS_SCRIPT_WEB_APP_URL;
  const sharedSecret = process.env.APPS_SCRIPT_SHARED_SECRET;
  if (!token || !webAppUrl || !sharedSecret) {
    console.error("telegram_bot_configuration_missing");
    return Response.json({ ok: false }, { status: 503 });
  }

  try {
    const text = update.text?.trim() ?? "";
    if (/^\/(?:start|help)(?:\s|$)/.test(text)) {
      await sendTelegramMessage(token, update.chatId, instructions);
    } else {
      const email = parseEmail(text);
      if (!email) {
        await sendTelegramMessage(token, update.chatId, invalidEmail);
      } else {
        await saveEmail(webAppUrl, sharedSecret, email, update.updateId);
        await sendTelegramMessage(token, update.chatId, savedEmail);
      }
    }
    return Response.json({ ok: true });
  } catch {
    // Telegram will retry. The storage layer accounts for repeated update IDs.
    console.error("telegram_update_processing_failed");
    return Response.json({ ok: false }, { status: 503 });
  }
}
