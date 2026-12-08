// spec: specs/letters.plan.md
// seed: seed.spec.ts

import { test, expect } from "../fixtures";
import { reset, adminLogin, portalLogin, createLetter, newSession, urls } from "./helpers";

test.describe("Letters", () => {
  test.beforeEach(async () => {
    await reset();
  });

  test("S4 Published letter is read-only; Duplicate yields an editable draft Alice receives", async ({ page, browser }) => {
    const title = "Welcome for Alice";
    const oldBody = "Hello Alice, welcome aboard.";
    const newBody = "Updated body text";

    // 1. In admin, sign in, create letter 'Welcome for Alice' for Alice, publish and wait for delivered.
    await adminLogin(page);
    await createLetter(page, title, oldBody, "Alice");
    const row = page.getByRole("row").filter({ hasText: title });
    await expect(row).toBeVisible();
    await row.getByRole("button", { name: "Send" }).click();
    await expect(row.getByRole("cell", { name: "delivered" })).toBeVisible({ timeout: 15_000 });

    // 2. Published letters are read-only: no Edit button, API rejects PUT, Duplicate is offered.
    await expect(row.getByRole("button", { name: "Edit" })).toHaveCount(0);
    const login = await fetch(`${urls.api}/auth/login`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ email: "admin@example.test", password: "admin-pass-1" }),
    });
    const { token } = await login.json();
    const list = (await (await fetch(`${urls.api}/letters`, { headers: { Authorization: `Bearer ${token}` } })).json()) as { id: number; title: string }[];
    const id = list.find((l) => l.title === title)!.id;
    const put = await fetch(`${urls.api}/letters/${id}`, {
      method: "PUT",
      headers: { "content-type": "application/json", Authorization: `Bearer ${token}` },
      body: JSON.stringify({ body: newBody }),
    });
    expect(put.status).toBe(409);
    expect(await put.json()).toEqual({ error: "Published letters cannot be edited" });

    // 3. Duplicate creates an editable draft, which can be edited and sent.
    await row.getByRole("button", { name: "Duplicate" }).click();
    const copy = page.getByRole("row").filter({ hasText: `Copy of ${title}` });
    await expect(copy.getByRole("cell", { name: "draft" })).toBeVisible();
    await copy.getByRole("button", { name: "Edit" }).click();
    const editForm = page.getByRole("form", { name: "Edit letter" });
    await expect(editForm.getByLabel("Body")).toHaveValue(oldBody);
    await editForm.getByLabel("Body").fill(newBody);
    await editForm.getByRole("button", { name: "Save changes" }).click();
    await copy.getByRole("button", { name: "Send" }).click();
    await expect(copy.getByRole("cell", { name: "delivered" })).toBeVisible({ timeout: 15_000 });

    // 4. In a second session sign in to portal as Alice and open the letter from inbox.
    const alice = await newSession(browser);
    try {
      await portalLogin(alice.page, "alice");
      await alice.page.getByRole("link", { name: `Copy of ${title}` }).click();
      const content = alice.page.getByRole("article", { name: "Letter content" });
      await expect(content).toHaveText(newBody);
      await expect(alice.page.getByText(oldBody)).toHaveCount(0);
      await alice.page.getByRole("link", { name: "Back to inbox" }).click();
      await alice.page.getByRole("link", { name: title, exact: true }).click();
      await expect(alice.page.getByRole("article", { name: "Letter content" })).toHaveText(oldBody);
    } finally {
      await alice.context.close();
    }
  });
});
