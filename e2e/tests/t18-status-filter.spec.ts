import { test, expect } from "../fixtures";
import { reset, adminLogin, urls } from "./helpers";

test.describe("Status filter", () => {
  test.beforeEach(async () => {
    await reset();
  });

  test("T18 Status select filters rows and shows an empty message", async ({ page }) => {
    const r = await fetch(`${urls.api}/test/seed`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        letters: [
          { title: "Draft one", body: "d", recipientEmail: "alice@example.test" },
          { title: "Ready one", body: "r", recipientEmail: "alice@example.test", status: "delivered" },
        ],
      }),
    });
    expect(r.status).toBe(201);

    await adminLogin(page);
    const rows = page.getByRole("row");
    const status = page.getByLabel("Status");
    await expect(rows.filter({ hasText: "Draft one" })).toBeVisible();
    await expect(rows.filter({ hasText: "Ready one" })).toBeVisible();

    await status.selectOption("delivered");
    await expect(rows.filter({ hasText: "Ready one" })).toBeVisible();
    await expect(rows.filter({ hasText: "Draft one" })).toHaveCount(0);

    await status.selectOption("failed");
    await expect(page.getByText("No letters with this status.")).toBeVisible();

    await status.selectOption("");
    await expect(rows.filter({ hasText: "Draft one" })).toBeVisible();
    await expect(rows.filter({ hasText: "Ready one" })).toBeVisible();

    // filter keeps applying while rows update: send the draft and watch it leave the Draft filter
    await status.selectOption("draft");
    const draft = rows.filter({ hasText: "Draft one" });
    await draft.getByRole("button", { name: "Send" }).click();
    await expect(draft).toHaveCount(0);
    await status.selectOption("delivered");
    await expect(draft.getByRole("cell", { name: "delivered" })).toBeVisible({ timeout: 15_000 });
  });
});
