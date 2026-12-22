import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { POST as webhook } from "../app/api/telegram/webhook/route";
import { GET as setupPage, POST as registerWebhook } from "../app/api/telegram/setup/route";
import { parseEmail } from "../lib/bot/email";

const token = "123:fake-token";
const webhookSecret = "test-webhook-secret";
const sharedSecret = "test-bridge-secret";
const bridgeUrl = "https://script.google.com/macros/s/test/exec";
const email = "candidate+demo@example.com";

const update = (text: string, updateId = 123) => ({
  update_id: updateId,
  message: { chat: { id: 100, type: "private" }, text },
});

function makeRequest(value: unknown, secret = webhookSecret) {
  return new Request("https://example.com/api/telegram/webhook", {
    method: "POST",
    headers: { "content-type": "application/json", "X-Telegram-Bot-Api-Secret-Token": secret },
    body: JSON.stringify(value),
  });
}

const fetchMock = vi.fn<typeof fetch>();

beforeEach(() => {
  fetchMock.mockReset();
  vi.stubGlobal("fetch", fetchMock);
  vi.stubEnv("TELEGRAM_BOT_TOKEN", token);
  vi.stubEnv("TELEGRAM_WEBHOOK_SECRET", webhookSecret);
  vi.stubEnv("APPS_SCRIPT_WEB_APP_URL", bridgeUrl);
  vi.stubEnv("APPS_SCRIPT_SHARED_SECRET", sharedSecret);
  vi.stubEnv("TELEGRAM_SETUP_SECRET", "test-setup-secret");
  vi.spyOn(console, "error").mockImplementation(() => {});
});

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe("email validation", () => {
  it.each([email, "student@dept.example.org", "=demo@example.com", "first.last@example.co.uk"])("accepts %s", (address) => {
    expect(parseEmail(`  ${address}  `)).toBe(address);
  });
  it.each(["hello", "a@b", "a..b@example.org", "x@-b.example", "a@example.com b@example.com", "a@b..com", "@example.com"])("rejects %s", (address) => {
    expect(parseEmail(address)).toBeNull();
  });
});

describe("Telegram webhook", () => {
  it("rejects unauthorized events before external calls", async () => {
    expect((await webhook(makeRequest(update(email), "wrong"))).status).toBe(401);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("explains public-sheet usage on /start", async () => {
    fetchMock.mockResolvedValueOnce(Response.json({ ok: true, result: {} }));
    expect((await webhook(makeRequest(update("/start")))).status).toBe(200);
    expect(fetchMock).toHaveBeenCalledTimes(1);
    const body = JSON.parse(String(fetchMock.mock.calls[0][1]?.body));
    expect(body.text).toContain("Таблица доступна всем по ссылке");
  });

  it("replies to invalid text without contacting the spreadsheet", async () => {
    fetchMock.mockResolvedValueOnce(Response.json({ ok: true, result: {} }));
    expect((await webhook(makeRequest(update("не email")))).status).toBe(200);
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(String(fetchMock.mock.calls[0][0])).toContain("/sendMessage");
    expect(JSON.parse(String(fetchMock.mock.calls[0][1]?.body)).text).toContain("корректный тестовый email");
  });

  it.each(["inserted", "duplicate"])("confirms successful storage result %s", async (status) => {
    fetchMock.mockResolvedValueOnce(Response.json({ ok: true, status }));
    fetchMock.mockResolvedValueOnce(Response.json({ ok: true, result: {} }));
    expect((await webhook(makeRequest(update(email)))).status).toBe(200);
    expect(fetchMock).toHaveBeenCalledTimes(2);
    expect(fetchMock.mock.calls[0][0]).toBe(bridgeUrl);
    expect(JSON.parse(String(fetchMock.mock.calls[0][1]?.body))).toEqual({ secret: sharedSecret, email, updateId: "123" });
    expect(JSON.parse(String(fetchMock.mock.calls[1][1]?.body)).text).toContain("Email сохранён");
  });

  it("asks Telegram to retry when storage fails, without confirming success", async () => {
    fetchMock.mockResolvedValueOnce(Response.json({ ok: false, status: "storage_error" }));
    expect((await webhook(makeRequest(update(email)))).status).toBe(503);
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it("ignores group messages", async () => {
    const value = update(email);
    value.message.chat.type = "group";
    expect((await webhook(makeRequest(value))).status).toBe(200);
    expect(fetchMock).not.toHaveBeenCalled();
  });
});

describe("temporary webhook registration", () => {
  it("is unavailable when the setup secret is removed", async () => {
    vi.stubEnv("TELEGRAM_SETUP_SECRET", "");
    expect(setupPage().status).toBe(404);
    const response = await registerWebhook(new Request("https://example.com", { method: "POST", body: new URLSearchParams({ secret: "wrong" }) }));
    expect(response.status).toBe(404);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("checks the registered bot before setting the exact webhook", async () => {
    fetchMock.mockResolvedValueOnce(Response.json({ ok: true, result: { username: "iloyou_novaskill2_bot" } }));
    fetchMock.mockResolvedValueOnce(Response.json({ ok: true, result: true }));
    fetchMock.mockResolvedValueOnce(Response.json({ ok: true, result: { url: "https://novaskill-sales-dashboard.vercel.app/api/telegram/webhook", pending_update_count: 0 } }));
    const request = new Request("https://example.com", { method: "POST", body: new URLSearchParams({ secret: "test-setup-secret" }) });
    const response = await registerWebhook(request);
    expect(response.status).toBe(200);
    expect(JSON.parse(String(fetchMock.mock.calls[1][1]?.body))).toMatchObject({
      secret_token: webhookSecret,
      allowed_updates: ["message"],
      max_connections: 1,
    });
    expect(JSON.stringify(await response.json())).not.toContain(token);
  });
});
