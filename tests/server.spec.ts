import { expect, test } from "@playwright/test";
import { routes } from "./routes";

// These rules live in deploy/nginx.conf, so they need a real deployment or container.
test.skip(!process.env.BASE_URL, "needs BASE_URL pointing at the Nginx build");

for (const route of routes) {
  test(`${route} is also served as Markdown`, async ({ request }) => {
    const markdown = await request.get(route, { headers: { Accept: "text/markdown" } });
    expect(markdown.headers()["content-type"]).toBe("text/markdown; charset=utf-8");
    expect(markdown.headers()["vary"]).toContain("Accept");
    expect(await markdown.text()).toContain("# ");
    const html = await request.get(route, { headers: { Accept: "text/html" } });
    expect(html.headers()["content-type"]).toContain("text/html");
  });
}

test("unknown addresses show the site's own 404", async ({ request }) => {
  for (const path of ["/nope", "/work/nope", "/_markdown/index.md"]) {
    const response = await request.get(path);
    expect(response.status(), path).toBe(404);
    expect(await response.text(), path).toContain("Daniel Villalobos");
  }
});

test("only staging is hidden from search engines", async ({ request, baseURL }) => {
  const staging = new URL(baseURL!).hostname.startsWith("staging.");
  const robots = await (await request.get("/robots.txt")).text();
  expect(/^Disallow: \/$/m.test(robots)).toBe(staging);
  const header = (await request.get("/")).headers()["x-robots-tag"];
  expect(header).toBe(staging ? "noindex, nofollow" : undefined);
});
