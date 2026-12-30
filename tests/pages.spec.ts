import { AxeBuilder } from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { routes } from "./routes";

for (const route of routes) {
  test(`${route} renders, fits the screen and is accessible`, async ({ page }) => {
    const errors: string[] = [];
    page.on("pageerror", (error) => errors.push(error.message));
    await page.emulateMedia({ reducedMotion: "reduce" });
    const response = await page.goto(route);
    expect(response?.status()).toBe(200);
    await expect(page.locator("h1")).toHaveCount(1);

    // Nothing may stretch the page sideways, including at the narrowest supported width.
    const { width, height } = page.viewportSize()!;
    for (const w of new Set([width, 320])) {
      await page.setViewportSize({ width: w, height });
      const wide = () =>
        page.evaluate(() => {
          const limit = document.documentElement.clientWidth + 1;
          // oxlint-disable-next-line unicorn/consistent-function-scoping -- runs inside the browser
          const clipped = (element: Element) => {
            for (let a = element.parentElement; a && a !== document.body; a = a.parentElement) {
              if (getComputedStyle(a).overflowX !== "visible") return true;
            }
            return false;
          };
          return [...document.querySelectorAll("body *")]
            .filter((e) => e.getBoundingClientRect().right > limit && !clipped(e))
            .map((e) => `${e.tagName}.${e.getAttribute("class")}`);
        });
      // Polled, because WebKit may still be applying the new size.
      await expect.poll(wide, { message: `elements wider than ${w}px` }).toEqual([]);
    }
    await page.setViewportSize({ width, height });

    const { violations } = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21aa"])
      .analyze();
    expect(violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).join(", ")}`)).toEqual(
      [],
    );

    // Every image on the page exists.
    const sources = await page
      .locator("img")
      .evaluateAll((images) => [
        ...new Set(
          images
            .map((image) => (image as HTMLImageElement).src)
            .filter((src) => src.startsWith("http")),
        ),
      ]);
    for (const src of sources) expect((await page.request.get(src)).status(), src).toBe(200);
    expect(errors).toEqual([]);
  });
}
