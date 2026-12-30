---
name: manage-portfolio-content
description: Add, update or remove a project, note or career entry on ponytojas.dev. Use for any change to portfolio content, its images or its metadata.
---

# Manage portfolio content

Write public copy in English, in the owner's plain first-person voice. Do not invent facts, figures or dates: ask for them.

## Project

One file, `src/content/projects/<slug>.mdx`, holds everything. The file name is the slug.

1. Copy the header of another project. `src/data/projects.ts` documents and validates each field.
   - `featured: true` gives the project a large print on the home page. The rest appear in the list below. Any number works. The owner chooses which.
   - `order` sorts both groups, lowest first. Values go in tens to leave room.
   - `image`, `href` and `cta` are optional.
2. Write the page text below the header. Start at `###` headings: the page supplies the `h1`. Use `ImageWithModal` for images and `LinkArrow` for links, as the other projects do. The text can be empty.
3. Put images in `public/projects/<slug>/`, as WebP, up to 1920px wide. Check them for personal data.
4. Draw the sentence in `rule` as a print in `src/components/ProjectPrint.astro`. It must come from what the project does. Show it to the owner before you publish.

## Note

1. Write the body in `src/content/notes/<slug>.mdx`, without the title.
2. Register it in `src/data/blog.ts` with the same `slug`, an ISO `date`, an `excerpt` and a `readTime`. Notes sort by date.
3. Give it an `ink` and a `rule`, and draw that rule in `src/components/NotePrint.astro`. It must come from the argument of the text. Show it to the owner before you publish.
4. In the text, `>` sets a key sentence large and `---` draws a pause with a piece of the print. Add that piece to `src/components/ui/NoteBreak.tsx`. Only enlarge sentences the owner wrote.

## Career entry

Edit `careerEntries` in `src/data/site.ts`, newest first. `since` is the first calendar year credited to the company and decides its size in the hero. The desktop hero has one letter of VILLALOBOS per year (ten): when a new year or company changes that count, stop and agree the design with the owner.

## Check

Routes, the sitemap, `llms.txt` and the Markdown pages are generated. The tests read the content folders, so new pages are covered without edits. Run `pnpm check`, then look at the changed page on desktop and at 390px.
