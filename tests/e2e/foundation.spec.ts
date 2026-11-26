import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

const routes = [
  ["./", "Art Conservator"],
  ["game/", "Game"],
  ["results/", "Results"],
  ["history/", "Restoration History"],
  ["profile/", "Profile"],
];

for (const [route, heading] of routes) {
  test(`${heading} loads directly and refreshes`, async ({ page }) => {
    expect((await page.goto(route))?.ok()).toBe(true);
    expect((await page.reload())?.ok()).toBe(true);
    await expect(
      page.getByRole("heading", { name: heading, exact: true }),
    ).toBeVisible();
  });
}

test("foundation page has no Axe violations @axe", async ({ page }) => {
  await page.goto("./");
  expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
});
