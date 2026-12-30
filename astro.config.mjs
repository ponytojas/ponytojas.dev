import { defineConfig } from "astro/config";
import react from "@astrojs/react";
import tailwindcss from "@tailwindcss/vite";
import mdx from "@mdx-js/rollup";
import remarkGfm from "remark-gfm";
import remarkFrontmatter from "remark-frontmatter";
import remarkMdxFrontmatter from "remark-mdx-frontmatter";
import { fileURLToPath } from "node:url";
import { smartQuotes } from "./src/lib/typography.ts";

/** Typographic quotes in MDX text. Code and JSX attributes keep theirs. */
const remarkSmartQuotes = () => (tree) => {
  const visit = (node) => {
    if (node.type === "text") node.value = smartQuotes(node.value);
    node.children?.forEach(visit);
  };
  visit(tree);
};

export default defineConfig({
  site: "https://ponytojas.dev",
  devToolbar: { enabled: false },
  integrations: [react()],
  vite: {
    plugins: [
      tailwindcss(),
      mdx({
        remarkPlugins: [remarkGfm, remarkFrontmatter, remarkMdxFrontmatter, remarkSmartQuotes],
      }),
    ],
    resolve: {
      alias: {
        "@": fileURLToPath(new URL("./src", import.meta.url)),
      },
    },
  },
});
