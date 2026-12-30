import { expect, test } from "@playwright/test";

test("the hero fits the first screen", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 760 });
  await page.goto("/");
  const box = await page.locator(".hero").boundingBox();
  expect(box!.y + box!.height).toBeLessThanOrEqual(761);
});

test("the mobile menu opens and navigates", async ({ page }) => {
  await page.goto("/");
  await page.locator('[aria-controls="mobile-menu"]').tap();
  const menu = page.locator("#mobile-menu");
  await expect(menu).toBeVisible();
  await menu.locator('a[href$="#experience"]').tap();
  await expect(menu).toBeHidden();
  await expect(page.locator("#experience")).toBeInViewport();
});

test("the viewer changes image with a swipe", async ({ page }) => {
  await page.goto("/work/shiori/");
  await page.locator(".case-cover").tap();
  await expect(page.locator("[data-count]")).toHaveText(/^1 \//);
  const cdp = await page.context().newCDPSession(page);
  const touch = (type: "touchStart" | "touchMove" | "touchEnd", x?: number) =>
    cdp.send("Input.dispatchTouchEvent", {
      type,
      touchPoints: x === undefined ? [] : [{ x, y: 380 }],
    });
  await touch("touchStart", 320);
  for (let x = 290; x >= 80; x -= 30) await touch("touchMove", x);
  await touch("touchEnd");
  await expect(page.locator("[data-count]")).toHaveText(/^2 \//);
});
