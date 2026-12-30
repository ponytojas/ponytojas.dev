import type { APIRoute } from "astro";
import { featuredProjects } from "@/data/site";
import { getAllBlogPosts } from "@/data/blog";

export const GET: APIRoute = ({ site }) => {
  const url = (path: string) => new URL(path, site).href;
  const projects = featuredProjects.map(
    (project) => `- [${project.title}](${url(`/work/${project.slug}/`)}): ${project.description}`,
  );
  const notes = getAllBlogPosts().map(
    (post) => `- [${post.title}](${url(`/notes/${post.slug}/`)}): ${post.excerpt}`,
  );
  const body = [
    "# Daniel Villalobos",
    "",
    "> Senior software engineer working on product and architecture, based in Spain.",
    "",
    "## Selected work",
    "",
    ...projects,
    "",
    "## Notes",
    "",
    ...notes,
    "",
    "## Contact and profiles",
    "",
    `- [Website](${url("/")})`,
    `- [CV](${url("/cv-danielVillalobos.pdf")})`,
    "- [Email](mailto:daniel.villalobosdel@icloud.com)",
    "- [GitHub](https://github.com/ponytojas)",
    "- [LinkedIn](https://www.linkedin.com/in/ponytojas/)",
    "",
  ].join("\n");
  return new Response(body, { headers: { "Content-Type": "text/plain; charset=utf-8" } });
};
