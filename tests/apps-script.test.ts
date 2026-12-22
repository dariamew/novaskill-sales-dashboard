import { readFileSync } from "node:fs";
import { runInNewContext } from "node:vm";
import { describe, expect, it, vi } from "vitest";
import { parseEmail } from "../lib/bot/email";

type ScriptResult = { ok: boolean; status: string };

function makeScript() {
  const rows = [["Email", "Получено (UTC)", "Update ID"]];
  let locked = false;
  const openById = vi.fn(() => ({ getSheetByName: () => sheet }));
  const sheet = {
    getLastRow: () => rows.length,
    getMaxRows: () => 1000,
    getRange: (row: number, column: number) => ({
      getDisplayValues: () => [rows[row - 1]],
      createTextFinder: (value: string) => ({
        matchEntireCell: () => ({ findNext: () => rows.slice(1).some((entry) => entry[column - 1] === value) ? {} : null }),
      }),
      setRichTextValues: (values: string[][]) => { expect(locked).toBe(true); rows[row - 1] = values[0]; },
    }),
  };
  const context = {
    PropertiesService: { getScriptProperties: () => ({ getProperty: () => "test-secret" }) },
    LockService: { getScriptLock: () => ({ waitLock: () => { locked = true; }, hasLock: () => locked, releaseLock: () => { locked = false; } }) },
    SpreadsheetApp: { openById, flush: () => {}, newRichTextValue: () => ({ setText: (value: string) => ({ build: () => value }) }) },
    ContentService: { MimeType: { JSON: "JSON" }, createTextOutput: (text: string) => ({ setMimeType: () => text }) },
  };
  const source = readFileSync(new URL("../integrations/apps-script/Code.gs", import.meta.url), "utf8");
  const script = runInNewContext(`${source}\n({ doPost, isEmail })`, context) as {
    doPost: (event: { postData: { contents: string } }) => string;
    isEmail: (value: string) => boolean;
  };
  const post = (body: Record<string, unknown>) => JSON.parse(script.doPost({ postData: { contents: JSON.stringify(body) } })) as ScriptResult;
  return { post, rows, openById, isEmail: script.isEmail };
}

describe("Apps Script storage", () => {
  it("validates authorization before opening the spreadsheet", () => {
    const { post, openById } = makeScript();
    expect(post({ secret: "wrong", email: "demo@example.com", updateId: "1" })).toEqual({ ok: false, status: "unauthorized" });
    expect(post({ secret: "test-secret", email: "invalid", updateId: "1" })).toEqual({ ok: false, status: "invalid_request" });
    expect(openById).not.toHaveBeenCalled();
  });

  it("keeps literal values, recognizes duplicates, and accepts a new event", () => {
    const { post, rows } = makeScript();
    const request = { secret: "test-secret", email: "=demo@example.com", updateId: "42" };
    expect(post(request)).toEqual({ ok: true, status: "inserted" });
    expect(post(request)).toEqual({ ok: true, status: "duplicate" });
    expect(post({ ...request, updateId: "43" })).toEqual({ ok: true, status: "inserted" });
    expect(rows).toHaveLength(3);
    expect(rows[1]).toEqual([request.email, expect.stringMatching(/^\d{4}-\d{2}-\d{2}T/), "42"]);
  });

  it("uses the same email grammar as the webhook", () => {
    const { isEmail } = makeScript();
    for (const address of ["name+tag@example.com", "=demo@example.com", "a..b@example.com", "a@@b.com", "foo", "x@-bad.example"]) {
      expect(isEmail(address)).toBe(parseEmail(address) !== null);
    }
  });
});
