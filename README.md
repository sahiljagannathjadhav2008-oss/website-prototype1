# Sahil Jadhav — Agentic Developer Portfolio

A dark, futuristic developer portfolio where five autonomous agent cursors (**Structure Designer**, **Typographer**, **Visual Designer**, **Component Developer**, and **Quality Inspector**) build every section and project card sequentially on the live page.

Works 100% statically on GitHub Pages with zero backend, database, or AI API keys required.

## Quick Customization

Edit [`src/data/portfolio.ts`](src/data/portfolio.ts) to update:
- Your name, location, and availability status (`PORTFOLIO_DATA.owner`)
- Hero headline, description, and CTA labels (`PORTFOLIO_DATA.hero`)
- About philosophy copy and principle cards (`PORTFOLIO_DATA.about`)
- Starter statistics (`PORTFOLIO_DATA.statistics`)
- Projects list (`PORTFOLIO_DATA.projects` — includes **PDF Studio**, **Agentic Canvas**, and **Local Dev Utilities** with `liveUrl` and `githubUrl`)
- Tech stack groups (`PORTFOLIO_DATA.techStack`)
- Contact email and social profile URLs (`PORTFOLIO_DATA.contact`)

## Local Development

```bash
npm install
npm run dev
```

## Testing & Verification

```bash
npx --yes tsx --test tests/*.test.ts
npm run lint
npm run build
```

## GitHub Pages Deployment

This repository includes [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml) and automatic `GITHUB_REPOSITORY` subpath handling in [`vite.config.ts`](vite.config.ts).

1. Push this project to a GitHub repository on the `main` branch.
2. In your GitHub repository, open **Settings → Pages** and set **Source** to **GitHub Actions**.
3. Every push to `main` automatically runs tests, builds `./dist` with the correct `/<repo-name>/` base path, and deploys to GitHub Pages.

## Optional Real-Time Visitor Cursors (Supabase Realtime)

The autonomous agent build runs locally with zero external dependencies. If you also want live visitors to see one another's cursors (clearly labeled separately as `Visitor`), configure these build-time environment variables:

```bash
VITE_SUPABASE_URL="https://your-project.supabase.co"
VITE_SUPABASE_ANON_KEY="your-anon-key"
VITE_ROOM_ID="portfolio-lobby"
```
