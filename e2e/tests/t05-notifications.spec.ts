import { test, expect } from "../fixtures";
import { reset, portalLogin, urls } from "./helpers";

test.describe("Portal notifications", () => {
  test.beforeEach(async () => {
    await reset();
  });

  test("T05 Unread delivered letters show New and count, opening clears both", async ({ page }) => {
    const r = await fetch(`${urls.api}/test/seed`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ letters: [
        { title: "First note", body: "One", recipientEmail: "alice@example.test", status: "delivered" },
        { title: "Second note", body: "Two", recipientEmail: "alice@example.test", status: "delivered" },
        { title: "Still a draft", body: "Three", recipientEmail: "alice@example.test", status: "draft" },
      ] }),
    });
    expect(r.status).toBe(201);

    await portalLogin(page, "alice");
    await expect(page.getByText("Notifications (2)")).toBeVisible();
    const first = page.getByRole("row").filter({ hasText: "First note" });
    await expect(first.getByText("New")).toBeVisible();

    await first.getByRole("link", { name: "First note" }).click();
    await expect(page.getByRole("article", { name: "Letter content" })).toHaveText("One");
    await page.getByRole("link", { name: "Back to inbox" }).click();

    await expect(page.getByText("Notifications (1)")).toBeVisible();
    await expect(page.getByRole("row").filter({ hasText: "First note" }).getByText("New")).toHaveCount(0);
    await expect(page.getByRole("row").filter({ hasText: "Second note" }).getByText("New")).toBeVisible();
  });
});
