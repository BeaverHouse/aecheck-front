import { expect, test, type Page } from "@playwright/test";

const characterApiPattern = /\/character(?:\?.*)?$/;

async function expectCharacterApiOK(page: Page) {
  const response = await page.waitForResponse(
    (res) =>
      characterApiPattern.test(new URL(res.url()).pathname) &&
      res.status() === 200,
  );
  const body = await response.json();

  expect(body).toHaveProperty("data");
  expect(Array.isArray(body.data)).toBe(true);
  expect(body.data.length).toBeGreaterThan(0);
}

// The tier intro opens half a second after load and hides the rest of the
// page from roles, so a slow page loses its banner to it.
test.beforeEach(async ({ page }) => {
  await page.addInitScript(() =>
    localStorage.setItem(
      "AE_CONFIG_V3_1",
      JSON.stringify({ state: { hasSeenTierIntro: true }, version: 0 }),
    ),
  );
});

test("home renders with character API data", async ({ page }) => {
  const apiResponse = expectCharacterApiOK(page);

  await page.goto("/");
  await apiResponse;

  await expect(page.getByRole("banner")).toContainText("AE Check");
  await expect(page.getByRole("heading", { name: "AE Check" })).toBeVisible();
  await expect(page.getByText(/Total Characters/)).toBeVisible();
  await expect(
    page.getByRole("banner").getByRole("link", { name: "Check", exact: true }),
  ).toBeVisible();
});

test("check renders with character API data", async ({ page }) => {
  const apiResponse = expectCharacterApiOK(page);

  await page.goto("/check");
  await apiResponse;

  await expect(page.getByRole("banner")).toContainText("AE Check");
  await expect(
    page.getByRole("main").getByRole("group").getByRole("button").first(),
  ).toBeVisible();
  await expect(page.locator("body")).not.toContainText(
    "Server is currently offline",
  );
});
