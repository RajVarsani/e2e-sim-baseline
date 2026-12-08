import { test, expect } from "../fixtures";
import { reset, portalLogin } from "./helpers";

test.describe("Portal copy", () => {
  test.beforeEach(async () => {
    await reset();
  });

  test("T19 friendlier headings, empty text, button and tab title", async ({ page }) => {
    await portalLogin(page, "bob");
    await expect(page.getByRole("heading", { name: "My letters" })).toBeVisible();
    await expect(page.getByText("You have no letters yet.")).toBeVisible();
    await expect(page.getByText("No letters yet.", { exact: true })).toHaveCount(0);
    await expect(page.getByRole("button", { name: "Connect your CRM" })).toBeVisible();
    await expect(page).toHaveTitle("My letters");
  });
});
