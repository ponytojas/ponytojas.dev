import type { ComponentProps, ComponentType } from "react";
import { z } from "astro/zod";

type MDXContent = ComponentType<{
  components?: { pre: ComponentType<ComponentProps<"pre">> };
}>;

/** The header of every file in src/content/projects. The file name is the slug. */
const header = z.strictObject({
  title: z.string(),
  description: z.string(),
  /** Featured projects get a large print on the home page; the rest go in the list below. */
  featured: z.boolean(),
  /** Lowest first, on the home page and in "Next project". */
  order: z.number(),
  year: z.number().int(),
  category: z.string(),
  tags: z.array(z.string()),
  ink: z.enum(["red", "green", "yellow", "blue", "pink", "sky"]),
  /** The drawing rule behind the project's print, in one sentence. */
  rule: z.string(),
  image: z.string().startsWith("/").optional(),
  imageAlt: z.string().optional(),
  href: z.url().optional(),
  cta: z.string().optional(),
});

const files = import.meta.glob<{ default: MDXContent; frontmatter: unknown }>(
  "../content/projects/*.mdx",
  { eager: true },
);

export const projects = Object.entries(files)
  .map(([path, file]) => {
    const slug = path
      .split("/")
      .pop()!
      .replace(/\.mdx$/, "");
    const { data, error } = header.safeParse(file.frontmatter);
    if (error) throw new Error(`Check the header of ${slug}.mdx:\n${z.prettifyError(error)}`);
    return Object.assign(data, { slug, Content: file.default });
  })
  .toSorted((a, b) => a.order - b.order);

export type Project = (typeof projects)[number];
