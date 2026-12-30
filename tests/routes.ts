import { readdirSync } from "node:fs";

const slugs = (folder: string) =>
  readdirSync(new URL(`../src/content/${folder}`, import.meta.url)).map((file) =>
    file.replace(/\.mdx$/, ""),
  );

/** Every page of the site, from the content folders: new entries are covered without edits. */
export const routes = [
  "/",
  ...slugs("projects").map((slug) => `/work/${slug}/`),
  ...slugs("notes").map((slug) => `/notes/${slug}/`),
];
