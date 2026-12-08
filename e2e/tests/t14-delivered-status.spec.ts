import { test, expect } from "../fixtures";
import { reset, portalLogin, urls } from "./helpers";

test.describe("Status delivered", () => {
  test.beforeEach(async () => {
    await reset();
  });

  test("T14 seed accepts delivered and the legacy ready alias; portal opens both", async ({ page }) => {
    const r = await fetch(`${urls.api}/test/seed`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        letters: [
          { title: "New status", body: "A", recipientEmail: "alice@example.test", status: "delivered" },
          { title: "Legacy alias", body: "B", recipientEmail: "alice@example.test", status: "ready" },
        ],
      }),
    });
    expect(r.status).toBe(201);
    const { letters } = (await r.json()) as { letters: { status: string }[] };
    expect(letters.map((l) => l.status)).toEqual(["delivered", "delivered"]);

    await portalLogin(page, "alice");
    for (const title of ["New status", "Legacy alias"]) {
      const row = page.getByRole("row").filter({ hasText: title });
      await expect(row.getByText("delivered", { exact: true })).toBeVisible();
      await expect(row.getByText("ready", { exact: true })).toHaveCount(0);
      await expect(row.getByRole("link", { name: title })).toBeVisible();
    }
  });
});
