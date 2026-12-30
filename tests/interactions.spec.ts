import { expect, test } from "@playwright/test";

test("a year in the hero opens its career entry", async ({ page }) => {
  await page.goto("/");
  await page.locator('a[href="#career-narrativa"]').first().click();
  await expect(page.locator("#career-narrativa")).toHaveAttribute("open");
  await expect(page.locator("#career-lumibit")).not.toHaveAttribute("open");
  await expect(page.locator("#career-narrativa")).toBeInViewport();
});

test("career entries work from the keyboard", async ({ page }) => {
  await page.goto("/");
  const entry = page.locator("#career-etra");
  await entry.locator("summary").focus();
  await page.keyboard.press("Enter");
  await expect(entry).toHaveAttribute("open");
  await page.keyboard.press("Enter");
  await expect(entry).not.toHaveAttribute("open");
});

test("the image viewer moves, closes and returns focus", async ({ page }) => {
  await page.goto("/work/shiori/");
  const cover = page.locator(".case-cover");
  await cover.click();
  const viewer = page.locator("[data-viewer]");
  await expect(viewer).toBeVisible();
  await expect(page.locator("[data-count]")).toHaveText(/^1 \//);
  await page.keyboard.press("ArrowRight");
  await expect(page.locator("[data-count]")).toHaveText(/^2 \//);
  await page.keyboard.press("ArrowLeft");
  await page.keyboard.press("Escape");
  await expect(viewer).toBeHidden();
  await expect(cover).toBeFocused();
});

test("client navigation keeps the viewer working", async ({ page }) => {
  await page.goto("/work/shiori/");
  await page.locator(".next-project").click();
  await expect(page).toHaveURL(/\/work\/labtools\/?$/);
  await page.locator(".case-cover").click();
  await expect(page.locator("[data-viewer]")).toBeVisible();
});
