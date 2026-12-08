import { test, expect } from "../fixtures";
import { reset, adminLogin, urls } from "./helpers";

test.describe("Whitespace-only fields", () => {
  test.use({ expectedErrors: ["Title is required"] });
  test.beforeEach(async () => {
    await reset();
  });

  test("T16 Admin form shows the API error, keeps values, clears on success", async ({ page }) => {
    await adminLogin(page);
    const form = page.getByRole("form", { name: "Compose letter" });
    await form.getByLabel("Title").fill("   ");
    await form.getByLabel("Body").fill("Some body");
    await form.getByLabel("Recipient").selectOption({ label: "Alice Portal (alice@example.test)" });
    await form.getByRole("button", { name: "Save draft" }).click();
    await expect(form.getByRole("alert")).toHaveText("Title is required");
    await expect(form.getByLabel("Body")).toHaveValue("Some body");
    await expect(form.getByLabel("Title")).toHaveValue("   ");

    await form.getByLabel("Title").fill("Real title");
    await form.getByRole("button", { name: "Save draft" }).click();
    await expect(form.getByRole("alert")).toHaveCount(0);
    await expect(page.getByRole("row").filter({ hasText: "Real title" })).toBeVisible();
  });

  test("T16 API trims and rejects empty title and body on create and update", async () => {
    const login = await fetch(`${urls.api}/auth/login`, {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: "admin@example.test", password: "admin-pass-1" }),
    });
    const { token } = (await login.json()) as { token: string };
    const call = (path: string, method: string, body: unknown) => fetch(`${urls.api}${path}`, {
      method, headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` }, body: JSON.stringify(body),
    });
    const users = (await (await fetch(`${urls.api}/users`, { headers: { Authorization: `Bearer ${token}` } })).json()) as { id: number }[];
    const recipientId = users[0].id;

    let r = await call("/letters", "POST", { title: "  ", body: "b", recipientId });
    expect(r.status).toBe(400);
    expect(await r.json()).toEqual({ error: "Title is required" });
    r = await call("/letters", "POST", { title: "t", body: " \n ", recipientId });
    expect(r.status).toBe(400);
    expect(await r.json()).toEqual({ error: "Body is required" });

    r = await call("/letters", "POST", { title: "  Padded  ", body: "  text  ", recipientId });
    expect(r.status).toBe(201);
    const letter = (await r.json()) as { id: number; title: string; body: string };
    expect(letter.title).toBe("Padded");
    expect(letter.body).toBe("text");

    r = await call(`/letters/${letter.id}`, "PUT", { title: "   " });
    expect(r.status).toBe(400);
    expect(await r.json()).toEqual({ error: "Title is required" });
    r = await call(`/letters/${letter.id}`, "PUT", { body: "  " });
    expect(r.status).toBe(400);
    expect(await r.json()).toEqual({ error: "Body is required" });
    r = await call(`/letters/${letter.id}`, "PUT", { title: "  New  " });
    expect(((await r.json()) as { title: string }).title).toBe("New");
  });
});
