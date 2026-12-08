import { test, expect } from "../fixtures";
import { reset, portalLogin, urls } from "./helpers";

test.describe("Portal navigation", () => {
  test.beforeEach(async () => {
    await reset();
  });

  test("letter and back links navigate without a full page load", async ({ page }) => {
    const r = await fetch(`${urls.api}/test/seed`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ letters: [{ title: "Nav letter", body: "Nav body", recipientEmail: "alice@example.test", status: "delivered" }] }),
    });
    expect(r.status).toBe(201);

    await portalLogin(page, "alice");
    await page.evaluate(() => { (window as unknown as { __noReload: boolean }).__noReload = true; });

    await page.getByRole("link", { name: "Nav letter" }).click();
    await expect(page).toHaveURL(/\/letters\/\d+$/);
    await expect(page.getByRole("article", { name: "Letter content" })).toHaveText("Nav body");

    await page.getByRole("link", { name: "Back to inbox" }).click();
    await expect(page).toHaveURL(`${urls.portal}/`);
    await expect(page.getByRole("heading", { name: "My letters" })).toBeVisible();

    await page.goBack();
    await expect(page.getByRole("article", { name: "Letter content" })).toBeVisible();

    expect(await page.evaluate(() => (window as unknown as { __noReload?: boolean }).__noReload)).toBe(true);
  });
});
