import { test, expect } from "../fixtures";
import { reset, urls, portalLogin, signIn } from "./helpers";

test.describe("CRM search", () => {
  test.beforeEach(async () => {
    await reset();
  });

  test("T09 Search clients by name or email, and no-match message", async ({ page }) => {
    await portalLogin(page, "alice");
    await page.getByRole("button", { name: "Connect your CRM" }).click();
    await signIn(page, "crm.user@example.test", "crm-pass-1");
    await page.getByRole("button", { name: "Allow" }).click();
    await expect(page).toHaveURL(new RegExp(`^${urls.portal}/`));

    const clients = page.getByRole("list", { name: "CRM clients" });
    await expect(clients.getByRole("listitem")).toHaveCount(4);

    const search = page.getByLabel("Search clients");
    await search.fill("JORDAN");
    await expect(clients.getByRole("listitem")).toHaveCount(1);
    await expect(clients).toContainText("Jordan Lee");

    await search.fill("patel@clients");
    await expect(clients.getByRole("listitem")).toHaveCount(1);
    await expect(clients).toContainText("Sam Patel");

    await search.fill("zzz-nobody");
    await expect(page.getByText("No clients found.")).toBeVisible();
    await expect(page.getByRole("list", { name: "CRM clients" })).toHaveCount(0);

    await search.fill("");
    await expect(clients.getByRole("listitem")).toHaveCount(4);
  });

  test("T09 API: /crm/clients filters case-insensitively and is per-user", async ({ page }) => {
    await portalLogin(page, "alice");
    const token = await page.evaluate(() => localStorage.getItem("token"));
    const get = async (q: string) => {
      const r = await fetch(`${urls.api}/crm/clients${q}`, { headers: { Authorization: `Bearer ${token}` } });
      return { status: r.status, body: (await r.json()) as { name: string }[] };
    };
    expect((await get("")).body).toEqual([]);
    await page.getByRole("button", { name: "Connect your CRM" }).click();
    await signIn(page, "crm.user@example.test", "crm-pass-1");
    await page.getByRole("button", { name: "Allow" }).click();
    await expect(page.getByRole("status")).toHaveText("Your CRM is connected");
    expect((await get("")).body.map((c) => c.name)).toEqual(["Jordan Lee", "Sam Patel", "Riley Chen", "Morgan Diaz"]);
    expect((await get("?q=riley")).body.map((c) => c.name)).toEqual(["Riley Chen"]);
    expect((await get("?q=LEE")).body.map((c) => c.name)).toEqual(["Jordan Lee"]);
    expect((await get("?q=nothing")).body).toEqual([]);
  });
});
