# StreamFlix — Self-hosted on GitHub Pages

A static React + Vite streaming UI. All user data (watchlist, ratings, reviews, watch progress) lives in the browser's `localStorage`. No backend.

## Quick start

```bash
npm install
npm run dev
```

## Deploy to GitHub Pages

1. Push this repo to `https://github.com/botaedits2024/flixo` (already configured).
2. In **GitHub → Settings → Pages**, set **Source = GitHub Actions**.
3. Push to `main` — the workflow at `.github/workflows/deploy.yml` builds and deploys automatically.
4. Site goes live at: **https://botaedits2024.github.io/flixo/**

### Custom domain at root?

If you point a domain at the root (no `/flixo/` path), open `vite.config.ts` and change:
```ts
base: mode === "production" ? "/flixo/" : "/",
```
to:
```ts
base: "/",
```
Also in `public/404.html` set `pathSegmentsToKeep = 0`.

## What works
- Browse, search, categories, detail pages, trailers, custom MP4s, Top 10
- Watchlist / continue watching / ratings / reviews (per-browser only)
- Content locker (AdBlueMedia)

## What was removed
- Login / signup / Google OAuth
- Cross-device sync
- Push notifications for new episodes
- Server-side OG meta for social previews
- TMDB API key is now public in the client bundle (`src/lib/tmdb.ts`)
