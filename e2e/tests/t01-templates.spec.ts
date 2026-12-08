import { test, expect } from "../fixtures";
import { reset, adminLogin } from "./helpers";

test.describe("Letter templates", () => {
  test.beforeEach(async () => {
    await reset();
  });

  test("T01 Save a template, reload, start a letter from it", async ({ page }) => {
    await adminLogin(page);
    const form = page.getByRole("form", { name: "Compose letter" });
    await form.getByLabel("Title").fill("Welcome pack");
    await form.getByLabel("Body").fill("Hello and welcome.");
    await form.getByRole("button", { name: "Save as template" }).click();
    await expect(page.getByText("Template saved")).toBeVisible();

    await page.reload();
    const select = page.getByLabel("Template");
    await expect(select.getByRole("option")).toHaveText(["Start from scratch", "Welcome pack"]);
    await select.selectOption({ label: "Welcome pack" });
    await expect(form.getByLabel("Title")).toHaveValue("Welcome pack");
    await expect(form.getByLabel("Body")).toHaveValue("Hello and welcome.");
    await expect(form.getByLabel("Recipient")).toHaveValue("");

    await select.selectOption({ label: "Start from scratch" });
    await expect(form.getByLabel("Title")).toHaveValue("");
  });

  test("T01 Reset clears templates", async ({ page }) => {
    await adminLogin(page);
    const form = page.getByRole("form", { name: "Compose letter" });
    await form.getByLabel("Title").fill("Gone soon");
    await form.getByLabel("Body").fill("Body");
    await form.getByRole("button", { name: "Save as template" }).click();
    await expect(page.getByText("Template saved")).toBeVisible();
    await reset();
    await page.reload();
    await page.getByLabel("Email").fill("admin@example.test");
    await page.getByLabel("Password").fill("admin-pass-1");
    await page.getByRole("button", { name: "Sign in" }).click();
    await expect(page.getByLabel("Template").getByRole("option")).toHaveText(["Start from scratch"]);
  });
});
