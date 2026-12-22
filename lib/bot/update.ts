export interface TelegramUpdate {
  updateId: number;
  chatId: number | null;
  text: string | null;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

export function readTelegramUpdate(value: unknown): TelegramUpdate | null {
  if (!isRecord(value) || typeof value.update_id !== "number" || !Number.isSafeInteger(value.update_id) || value.update_id < 0) {
    return null;
  }
  const message = value.message;
  if (!isRecord(message) || !isRecord(message.chat) || message.chat.type !== "private") {
    return { updateId: value.update_id, chatId: null, text: null };
  }
  const chatId = message.chat.id;
  if (typeof chatId !== "number" || !Number.isSafeInteger(chatId)) return null;

  return {
    updateId: value.update_id,
    chatId,
    text: typeof message.text === "string" ? message.text : null,
  };
}
