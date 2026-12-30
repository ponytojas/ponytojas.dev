# ponytojas.dev

Personal site of Daniel Villalobos. Static Astro 7 (Vite 8), React 19 for static markup only (nothing hydrates), Tailwind 4, MDX. Nginx serves the build. Public copy is in English.

## Commands

Node 24 or newer. pnpm switches to the version in `package.json` by itself.

| Task                       | Command                                                                                                            |
| -------------------------- | ------------------------------------------------------------------------------------------------------------------ |
| Install                    | `pnpm install --frozen-lockfile`, then once `pnpm exec playwright install chromium webkit`                         |
| Develop                    | `pnpm dev` (port 4321; Astro runs it in the background for agents: `pnpm exec astro dev status`, `logs` or `stop`) |
| Everything CI runs         | `pnpm check` (about 15 seconds)                                                                                    |
| Format, lint, types        | `pnpm format` (oxfmt), `pnpm lint` (oxlint), `pnpm typecheck` (`astro check`)                                      |
| Browser tests              | `pnpm build && pnpm test`; one file: `pnpm test pages`; one page: `pnpm test -g shiori`                            |
| Same tests on a deployment | `BASE_URL=https://staging.ponytojas.dev pnpm test` (also runs the Nginx checks)                                    |

Tests run against `dist`, so build first. Run `pnpm check` before you push.

## Where things live

| Path                                                  | What it holds                                                                           |
| ----------------------------------------------------- | --------------------------------------------------------------------------------------- |
| `src/content/projects`                                | One MDX file per project: all its data in the header, the page text below               |
| `src/data/projects.ts`                                | Loads and validates those headers. The build fails and names the file when one is wrong |
| `src/content/notes`, `src/data/blog.ts`               | MDX bodies of the notes, and their registry                                             |
| `src/data/site.ts`                                    | Career entries, inks                                                                    |
| `src/content/experiences`, `src/content/publications` | Longer texts that no page renders. The visible career text is in `site.ts`              |
| `src/components/ProjectPrint.astro`                   | One SVG print per project                                                               |
| `src/components/NotePrint.astro`                      | One wide SVG print per note, drawn from the `rule` in `blog.ts`                         |
| `src/components/Mark.astro`                           | The logo: career stripes, one unit per year, from `careerStages` in `site.ts`           |
| `src/lib/viewer.ts`                                   | Image viewer: swipe, pinch, zoom, keyboard                                              |
| `src/data/letterforms.ts`                             | Generated outlines of the hero letters. Do not edit by hand                             |
| `src/styles/tokens.css`                               | Colours, type scale, spacing. Use these variables, not literal values                   |
| `scripts/generate-markdown.mjs`                       | Writes the Markdown version of each page after the build                                |
| `deploy/nginx.conf`                                   | Markdown negotiation, 404, staging robots header                                        |

To add or change a project, note or job, follow `.claude/skills/manage-portfolio-content/SKILL.md`.

## Design

- The subject supplies the material. White or near-black paper, six inks, Archivo only. No decorative grain, labels or effects.
- Hero: each letter of VILLALOBOS stands on one career year, coloured by company. On portrait screens the companies are full-width strata under the condensed name, as thick as the years spent there.
- Each project has one print, drawn from the `rule` in its MDX header.
- Keep the hero name and mobile menu animations, and support reduced motion. Keep the CV link. The owner rejected a prominent work button in the hero.
- Prefer native HTML for navigation, disclosures and dialogs.

## Traps

- Wide content in MDX (diagrams, tables) can stretch the page sideways on phones. The `pages` tests catch it at 320px.
- `inkColor` in `site.ts` repeats the ink values of `tokens.css`, because meta tags cannot read CSS variables. Change both.
- `icon.svg`, `icon-180.png` and `favicon.ico` in `public/` are static copies of the logo. Redraw them when a career year or an ink changes.
- Scripts must start on `astro:page-load`: `ClientRouter` replaces pages without a reload.
- An Nginx `location` with its own `error_page` or `add_header` loses the ones it would inherit.
- TypeScript stays on 6: `@astrojs/check` does not support 7 yet. `pnpm-workspace.yaml` explains the other pins.
- Cloudflare keeps files from `public/` for four hours. Give a replaced image a new name, or visitors keep seeing the old one.
- Emulated phones do not show Safari's toolbar or real touch. Say so when a change needs a physical iPhone.

## Releases

- Merging to `main` deploys https://ponytojas.dev through Dokploy. Do not merge, push to `main` or redeploy production unless the owner asks for it.
- Work on a branch and open a pull request. Staging deploys by hand from any branch: see `docs/staging.md`.
- Never commit credentials or review screenshots. Never copy production credentials or shared data into previews.
