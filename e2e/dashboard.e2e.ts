import { expect, test } from "@playwright/test";

test("дашборд доступен, меняет данные и сценарии без переполнения", async ({ page }, testInfo) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("console", (message) => {
    if (message.type() === "error") errors.push(message.text());
  });

  await page.goto("/");
  await expect(page.getByRole("heading", { name: "Свой отдел продаж" })).toBeVisible();
  await expect(page.locator("main section")).toHaveCount(7);
  await expect(page.locator(".kpi-card").first()).toContainText("176");
  await expect(page.locator(".hot-card")).toContainText("18");

  const hasHorizontalOverflow = () => page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
  expect(await hasHorizontalOverflow()).toBe(false);
  await page.screenshot({ path: testInfo.outputPath("overview.png"), fullPage: false });
  await page.screenshot({ path: testInfo.outputPath("full-report.png"), fullPage: true });

  await page.getByRole("button", { name: "Июнь", exact: true }).click();
  await expect(page.locator(".kpi-card").first()).toContainText("92");
  await expect(page.locator(".hot-card")).toContainText("9");
  await expect(page.getByRole("button", { name: "Июнь: 92 тёплых контактов в день" })).toHaveAttribute("aria-pressed", "true");
  await page.getByRole("button", { name: "Июль", exact: true }).click();
  await expect(page.locator(".kpi-card").first()).toContainText("127");
  await expect(page.locator(".hot-card")).toContainText("14");
  await page.getByRole("button", { name: "Август: 176 тёплых контактов в день" }).click();
  await expect(page.getByRole("button", { name: "Август", exact: true })).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator(".kpi-card").first()).toContainText("176");

  await expect(page.locator(".funnel-stage")).toHaveText([/64%/, /18%/, /7%/]);
  await page.getByRole("button", { name: "Горячие заявки", exact: true }).click();
  await expect(page.locator(".funnel-stage")).toHaveText([/82%/, /61%/, /43%/]);
  await page.getByRole("button", { name: "Тёплые контакты", exact: true }).click();
  await expect(page.locator(".funnel-stage")).toHaveText([/64%/, /18%/, /7%/]);

  const result = page.locator(".calculator-result");
  const slider = page.getByRole("slider", { name: "Менеджеров в смене" });
  await expect(result).toHaveClass(/balance/);
  await expect(result).toContainText("6,86");
  await page.getByRole("button", { name: "Уменьшить число менеджеров" }).click();
  await expect(result).toHaveClass(/deficit/);
  await expect(result).toContainText("−6 ч");
  await page.getByRole("button", { name: "Увеличить число менеджеров" }).click();
  await expect(result).toHaveClass(/balance/);
  await page.getByRole("button", { name: "8 · Резерв" }).click();
  await expect(result).toHaveClass(/reserve/);
  await expect(result).toContainText("56");
  await slider.focus();
  await slider.press("Home");
  await expect(result).toHaveClass(/deficit/);
  await expect(page.getByRole("button", { name: "Уменьшить число менеджеров" })).toBeDisabled();
  await slider.press("End");
  await expect(result).toHaveClass(/reserve/);
  await expect(page.getByRole("button", { name: "Увеличить число менеджеров" })).toBeDisabled();
  await page.getByRole("button", { name: "7 · Баланс" }).click();
  await expect(result).toHaveClass(/balance/);
  await page.getByText("Как рассчитан штат").click();
  await expect(page.locator(".methodology")).toHaveAttribute("open", "");
  expect(await hasHorizontalOverflow()).toBe(false);

  await page.getByRole("link", { name: "Показать рекомендацию" }).click();
  await expect(page).toHaveURL(/#recommendation$/);
  await expect(page.getByRole("heading", { name: "Решение и план перехода" })).toBeInViewport();
  await expect(page.locator(".recommendation-intro")).toContainText("12");
  expect(errors).toEqual([]);
});
