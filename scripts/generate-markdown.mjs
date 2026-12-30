import { readFile, readdir, mkdir, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { load } from "cheerio";
import TurndownService from "turndown";
import { gfm } from "turndown-plugin-gfm";

const output = "dist";
// Pages whose title is outside <main>, by section.
const contentOf = { work: ".case-hero, .case-main", notes: ".note-hero, .rule, .note-content" };
const routes = [""];
for (const section of ["work", "notes"]) {
  for (const entry of await readdir(join(output, section), { withFileTypes: true })) {
    if (entry.isDirectory()) routes.push(`${section}/${entry.name}`);
  }
}

const converter = new TurndownService({ headingStyle: "atx", codeBlockStyle: "fenced" });
converter.use(gfm);
for (const route of routes) {
  const html = await readFile(join(output, route, "index.html"), "utf8");
  const $ = load(html);
  const canonical = $('link[rel="canonical"]').attr("href");
  const selection = $(contentOf[route.split("/")[0]] ?? "main");
  selection.find("script, style, nav, [aria-hidden=true], button:not(:has(img)), svg").remove();
  selection
    .find("h1[aria-label]")
    .each((_, element) => $(element).text($(element).attr("aria-label")));
  selection.find("a[href], img[src]").each((_, element) => {
    const attribute = element.tagName === "a" ? "href" : "src";
    const value = $(element).attr(attribute);
    if (value && canonical) $(element).attr(attribute, new URL(value, canonical).href);
  });
  const content = selection
    .toArray()
    .map((element) => $.html(element))
    .join("\n");
  const markdown = converter.turndown(content).trim() + "\n";
  if (!markdown || !markdown.includes("# ")) throw new Error(`Missing content for ${route || "/"}`);
  const target = join(output, "_markdown", route);
  await mkdir(target, { recursive: true });
  await writeFile(join(target, "index.md"), markdown);
}
