import { test, expect } from "../fixtures";
import { reset, adminLogin, signIn, createLetter, urls } from "./helpers";

test.describe("Editor role", () => {
  test.use({ expectedErrors: ["This account cannot sign in here", "Only admins can publish"] });
  test.beforeEach(async () => {
    await reset();
  });

  test("T13 editor drafts but cannot send; admin header shows roles; portal user blocked", async ({ page, browser }) => {
    await page.goto(urls.admin);
    await signIn(page, "editor@example.test", "editor-pass-1");
    await expect(page.getByRole("heading", { name: "Letter Studio" })).toBeVisible();
    await expect(page.getByText("Eddie Editor (editor)")).toBeVisible();
    await createLetter(page, "Editor draft", "Draft body.", "Alice");
    const row = page.getByRole("row").filter({ hasText: "Editor draft" });
    await expect(row.getByRole("cell", { name: "draft", exact: true })).toBeVisible();
    await row.getByRole("button", { name: "Edit" }).click();
    await expect(page.getByRole("button", { name: "Save changes" })).toBeVisible();
    await expect(page.getByRole("button", { name: "Send" })).toHaveCount(0);
    await expect(page.getByRole("button", { name: "Resend" })).toHaveCount(0);

    const result = await page.evaluate(async (api) => {
      const h = { Authorization: `Bearer ${localStorage.getItem("token")}` };
      const list = (await (await fetch(`${api}/letters`, { headers: h })).json()) as { id: number }[];
      const r = await fetch(`${api}/letters/${list[0].id}/publish`, { method: "POST", headers: h });
      return { status: r.status, body: await r.json() };
    }, urls.api);
    expect(result.status).toBe(403);
    expect(result.body).toEqual({ error: "Only admins can publish" });

    const admin = await browser.newContext();
    try {
      const ap = await admin.newPage();
      await adminLogin(ap);
      await expect(ap.getByText("Admin User (admin)")).toBeVisible();
      await expect(ap.getByRole("row").filter({ hasText: "Editor draft" }).getByRole("button", { name: "Send" })).toBeVisible();
    } finally {
      await admin.close();
    }

    const portalUser = await browser.newContext();
    try {
      const pp = await portalUser.newPage();
      await pp.goto(urls.admin);
      await signIn(pp, "alice@example.test", "alice-pass-1");
      await expect(pp.getByRole("alert")).toHaveText("This account cannot sign in here");
    } finally {
      await portalUser.close();
    }
  });
});
