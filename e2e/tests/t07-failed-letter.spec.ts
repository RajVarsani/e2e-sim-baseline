import { test, expect } from "../fixtures";
import { reset, adminLogin, portalLogin, createLetter, newSession, urls } from "./helpers";

test.describe("Letters", () => {
  test.beforeEach(async () => {
    await reset();
  });

  test("T07 failed letter page says it could not be delivered", async ({ page, browser }) => {
    const title = "Doomed letter";
    await adminLogin(page, "/?forceFail=1");
    await createLetter(page, title, "This will fail.", "Alice");
    const row = page.getByRole("row").filter({ hasText: title });
    await row.getByRole("button", { name: "Send" }).click();
    await expect(row.getByRole("cell", { name: "failed" })).toBeVisible({ timeout: 15_000 });

    const letterId = await page.evaluate(async (api) => {
      const r = await fetch(`${api}/letters`, { headers: { Authorization: `Bearer ${localStorage.getItem("token")}` } });
      return ((await r.json()) as { id: number; title: string }[]).find((l) => l.title === "Doomed letter")!.id;
    }, urls.api);

    const alice = await newSession(browser);
    try {
      await portalLogin(alice.page, "alice");
      await alice.page.goto(`${urls.portal}/letters/${letterId}`);
      await expect(alice.page.getByText("This letter could not be delivered. Please contact support.")).toBeVisible();
      await expect(alice.page.getByText("being prepared")).toHaveCount(0);
      await expect(alice.page.getByRole("article", { name: "Letter content" })).toHaveCount(0);
    } finally {
      await alice.context.close();
    }
  });
});
