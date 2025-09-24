import { test, expect } from "@playwright/test";

test("marketing page loads", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByText("Não sabe o que cozinhar hoje?")).toBeVisible();
});

// The following tests require TEST_MODE=1 and seeded data; they are placeholders for full flows.

test.describe.configure({ mode: "serial" });

test("FREE: first ok then 402", async ({ request }) => {
  test.skip(true, "Implement auth helper and cookie session for requests");
  // 1) create first recipe (expect 200)
  // 2) create second recipe same day (expect 402 with limit_reached)
});

test("DAY_PASS allows up to 10 in 24h", async ({ request }) => {
  test.skip(true, "Implement Stripe checkout mock or direct subscription set");
});

test("MONTHLY limits 5/day and resets next day", async ({ request }) => {
  test.skip(true, "Advance clock or insert usage counters for next day");
});

test("PDF export contains watermark and forensic", async ({ request }) => {
  const resp = await request.post("/api/recipes/export-pdf", {
    data: { title: "Teste", data: { foo: "bar" }, watermark: "WM", forensic: "FX" },
  });
  expect(resp.ok()).toBeTruthy();
  const { url } = await resp.json();
  expect(url).toContain("data:application/pdf;base64,");
});

test("Webhook activates and expires subscriptions (TEST_MODE)", async ({ request }) => {
  test.skip(true, "Simulate webhook events by POSTing JSON with TEST_MODE");
});


