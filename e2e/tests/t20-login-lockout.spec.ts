import { test, expect } from "../fixtures";
import { reset, urls, signIn } from "./helpers";

const LOCKED = "Too many attempts. Try again in 10 minutes.";

async function login(email: string, password: string) {
  return fetch(`${urls.api}/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
  });
}

test.describe("Login lockout", () => {
  test.use({ expectedErrors: ["Invalid email or password", LOCKED] });
  test.beforeEach(async () => {
    await reset();
  });

  test("T20 Five failures lock the email out, even with the right password", async () => {
    for (let i = 0; i < 5; i++) expect((await login("alice@example.test", "nope")).status).toBe(401);
    const locked = await login("alice@example.test", "alice-pass-1");
    expect(locked.status).toBe(429);
    expect(await locked.json()).toEqual({ error: LOCKED });
    // other emails are unaffected
    expect((await login("bob@example.test", "bob-pass-1")).status).toBe(200);
  });

  test("T20 A successful login resets the counter; reset clears lockouts", async () => {
    for (let i = 0; i < 4; i++) await login("alice@example.test", "nope");
    expect((await login("alice@example.test", "alice-pass-1")).status).toBe(200);
    for (let i = 0; i < 4; i++) expect((await login("alice@example.test", "nope")).status).toBe(401);
    expect((await login("alice@example.test", "alice-pass-1")).status).toBe(200);

    for (let i = 0; i < 5; i++) await login("alice@example.test", "nope");
    expect((await login("alice@example.test", "alice-pass-1")).status).toBe(429);
    await reset();
    expect((await login("alice@example.test", "alice-pass-1")).status).toBe(200);
  });

  for (const [app, email, pass] of [
    ["admin", "admin@example.test", "admin-pass-1"],
    ["portal", "alice@example.test", "alice-pass-1"],
  ] as const) {
    test(`T20 ${app} shows the lockout message; a single wrong password shows the usual one`, async ({ page }) => {
      await page.goto(urls[app]);
      await signIn(page, email, "wrong-pass");
      await expect(page.getByRole("alert")).toHaveText("Invalid email or password");
      for (let i = 0; i < 4; i++) await login(email, "wrong-pass");
      await signIn(page, email, pass);
      await expect(page.getByRole("alert")).toHaveText(LOCKED);
    });
  }
});
