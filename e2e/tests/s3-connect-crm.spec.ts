// spec: specs/letters.plan.md
// seed: seed.spec.ts

import { test, expect } from "../fixtures";
import { reset, urls, portalLogin, signIn } from "./helpers";

test.describe("Letters", () => {
  test.beforeEach(async () => {
    await reset();
  });

  test("S3 Portal Alice connects CRM via OAuth and sees clients", async ({ page }) => {
    // 1. Open portal and sign in as alice@example.test / alice-pass-1.
    await portalLogin(page, "alice");

    // 2. Click Connect CRM.
    await page.getByRole("button", { name: "Connect your CRM" }).click();
    await expect(page).toHaveURL(new RegExp(`^${urls.crm}/`));
    await expect(page.getByRole("heading", { name: "CRM sign in" })).toBeVisible();

    // 3. Sign in to crm as crm.user@example.test / crm-pass-1 if prompted, then click Allow.
    await signIn(page, "crm.user@example.test", "crm-pass-1");
    await expect(page.getByRole("heading", { name: "Authorize access" })).toBeVisible();
    await page.getByRole("button", { name: "Allow" }).click();
    await expect(page).toHaveURL(new RegExp(`^${urls.portal}/`));

    // 4. View the CRM clients on the portal.
    await expect(page.getByRole("status")).toHaveText("Your CRM is connected");
    const clients = page.getByRole("list", { name: "CRM clients" });
    await expect(clients.getByRole("listitem")).toHaveCount(4);
    await expect(page.getByRole("heading", { name: "Clients (4)" })).toBeVisible();
    await expect(clients).toContainText("Jordan Lee");
    await expect(clients).toContainText("Sam Patel");
    await expect(clients).toContainText("Riley Chen");
    await expect(clients).toContainText("Morgan Diaz");
  });

  test("T10 Disconnect CRM hides clients, then reconnect works", async ({ page }) => {
    const connect = async () => {
      await page.getByRole("button", { name: "Connect your CRM" }).click();
      // the CRM keeps its own session, so a reconnect lands straight on the consent page
      const signInHeading = page.getByRole("heading", { name: "CRM sign in" });
      await expect(signInHeading.or(page.getByRole("heading", { name: "Authorize access" }))).toBeVisible();
      if (await signInHeading.isVisible()) await signIn(page, "crm.user@example.test", "crm-pass-1");
      await page.getByRole("button", { name: "Allow" }).click();
      await expect(page).toHaveURL(new RegExp(`^${urls.portal}/`));
      await expect(page.getByRole("status")).toHaveText("Your CRM is connected");
    };
    await portalLogin(page, "alice");
    await expect(page.getByRole("button", { name: "Disconnect CRM" })).toHaveCount(0);
    await connect();
    await expect(page.getByRole("list", { name: "CRM clients" }).getByRole("listitem")).toHaveCount(4);

    const del = page.waitForResponse((r) => r.url().endsWith("/crm/connection") && r.request().method() === "DELETE");
    await page.getByRole("button", { name: "Disconnect CRM" }).click();
    expect((await del).ok()).toBe(true);
    await expect(page.getByRole("button", { name: "Connect your CRM" })).toBeVisible();
    await expect(page.getByRole("list", { name: "CRM clients" })).toHaveCount(0);
    await expect(page.getByRole("button", { name: "Disconnect CRM" })).toHaveCount(0);

    await connect();
    await expect(page.getByRole("list", { name: "CRM clients" }).getByRole("listitem")).toHaveCount(4);
  });
});
