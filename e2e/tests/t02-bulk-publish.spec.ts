import { test, expect } from "../fixtures";
import { reset, adminLogin, createLetter } from "./helpers";

test.describe("Bulk publish", () => {
  test.beforeEach(async () => {
    await reset();
  });

  test("T02 Publish selected publishes only the selected drafts", async ({ page }) => {
    await adminLogin(page);
    await createLetter(page, "Bulk one", "Body one", "Alice");
    await expect(page.getByRole("row").filter({ hasText: "Bulk one" })).toBeVisible();
    await createLetter(page, "Bulk two", "Body two", "Alice");
    await expect(page.getByRole("row").filter({ hasText: "Bulk two" })).toBeVisible();
    await createLetter(page, "Bulk three", "Body three", "Bob");
    await expect(page.getByRole("row").filter({ hasText: "Bulk three" })).toBeVisible();

    const publishSelected = page.getByRole("button", { name: "Publish selected" });
    await expect(publishSelected).toBeDisabled();

    await page.getByRole("checkbox", { name: "Select Bulk one" }).check();
    await page.getByRole("checkbox", { name: "Select Bulk two" }).check();
    await expect(publishSelected).toBeEnabled();
    await publishSelected.click();

    await expect(page.getByText("Published 2 letters")).toBeVisible();
    await expect(publishSelected).toBeDisabled();
    for (const t of ["Bulk one", "Bulk two"]) {
      const row = page.getByRole("row").filter({ hasText: t });
      await expect(row.getByRole("cell", { name: "delivered" })).toBeVisible({ timeout: 15_000 });
      await expect(row.getByRole("checkbox")).toHaveCount(0);
    }
    const third = page.getByRole("row").filter({ hasText: "Bulk three" });
    await expect(third.getByRole("cell", { name: "draft" })).toBeVisible();
    await expect(page.getByRole("checkbox", { name: "Select Bulk three" })).not.toBeChecked();
  });
});
