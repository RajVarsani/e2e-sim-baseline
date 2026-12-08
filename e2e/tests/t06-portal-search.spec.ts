import { test, expect } from "../fixtures";
import { reset, portalLogin, urls } from "./helpers";

test.describe("Portal inbox search", () => {
  test.beforeEach(async () => {
    await reset();
  });

  test("T06 Search filters inbox rows by title, case-insensitive, and clears", async ({ page }) => {
    const r = await fetch(`${urls.api}/test/seed`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ letters: [
        { title: "Quarterly Report", body: "One", recipientEmail: "alice@example.test", status: "delivered" },
        { title: "Holiday schedule", body: "Two", recipientEmail: "alice@example.test", status: "delivered" },
        { title: "Report follow-up", body: "Three", recipientEmail: "alice@example.test", status: "delivered" },
      ] }),
    });
    expect(r.status).toBe(201);

    await portalLogin(page, "alice");
    const search = page.getByLabel("Search letters");
    await expect(page.getByRole("row", { name: /Holiday schedule/ })).toBeVisible();

    await search.fill("rEPORT");
    await expect(page.getByRole("row", { name: /Quarterly Report/ })).toBeVisible();
    await expect(page.getByRole("row", { name: /Report follow-up/ })).toBeVisible();
    await expect(page.getByRole("row", { name: /Holiday schedule/ })).toHaveCount(0);

    await search.fill("zzz");
    await expect(page.getByText("No letters match your search.")).toBeVisible();

    await search.clear();
    await expect(page.getByText("No letters match your search.")).toHaveCount(0);
    await expect(page.getByRole("row", { name: /Holiday schedule/ })).toBeVisible();
    await expect(page.getByRole("row", { name: /Quarterly Report/ })).toBeVisible();
  });
});
