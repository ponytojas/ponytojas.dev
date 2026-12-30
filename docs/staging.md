# Deployment

Both sites run on Dokploy (https://admin.ponytojas.dev) behind Traefik and Cloudflare. Each builds the repository `Dockerfile` and serves static files with Nginx on port 80.

|                     | Production                   | Staging                       |
| ------------------- | ---------------------------- | ----------------------------- |
| URL                 | https://ponytojas.dev        | https://staging.ponytojas.dev |
| Dokploy application | `ponytojas-web-9nosf6`       | `ponytojas-staging-gglcbh`    |
| Branch              | `main`                       | The branch under review       |
| Deploys             | Automatically on push        | By hand                       |
| Build argument      | None (`SITE_ENV=production`) | `SITE_ENV=staging`            |

`SITE_ENV=staging` adds `noindex` to the HTML and blocks crawlers in `robots.txt`. Nginx adds `X-Robots-Tag` for the staging hostname. The site is static: staging needs no production data or credentials.

## Review a branch on staging

1. Push the branch.
2. In the staging application, set the GitHub branch and deploy. Leave automatic deployment off.
3. Check that the deployment finished and names your commit.
4. Run `BASE_URL=https://staging.ponytojas.dev pnpm test`.

To test the production image without deploying:

```sh
docker build -t site . && docker run --rm -p 4390:80 site
BASE_URL=http://localhost:4390 pnpm test
```

## Cloudflare

- **Bypass cache for negotiated portfolio pages** covers the home page, `/work/` and `/notes/` on both domains, because the same URL serves HTML or Markdown.
- **Redirect www to ponytojas.dev** answers 301 and keeps the path and query.
- The minimum TLS version is 1.2, in Full (strict) mode.

## Roll back

Revert the merge commit on `main`: Dokploy deploys the previous version. Disable a Cloudflare rule by name to undo it.
