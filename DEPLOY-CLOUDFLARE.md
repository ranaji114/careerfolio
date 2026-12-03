# Cloudflare deployment guide (full stack)

Careerfolio deploys to **Cloudflare Pages** with the `/functions` directory
providing the backend API and **D1** (Cloudflare's SQLite database) storing
every user account and portfolio. Images are stored as cropped data URLs
inside the portfolio JSON — no separate image bucket needed.

## One-time setup

```bash
npm install
npm run build                       # outputs dist/

# 1. Create the database
npx wrangler d1 create careerfolio  # copy the database_id into wrangler.toml

# 2. Create the tables
npx wrangler d1 execute careerfolio --file=./db/schema.sql --remote

# 3. Set the auth secret (any long random string)
npx wrangler pages secret put AUTH_SECRET --project-name careerfolio
```

## Deploy

```bash
npx wrangler login
npx wrangler pages deploy dist
```

Or connect the GitHub repo in the Cloudflare dashboard — Pages auto-detects
`wrangler.toml`, builds with `npm run build`, outputs `dist/`, and mounts
`functions/` automatically.

## What runs where

| Piece | Where |
|---|---|
| Frontend (React/Vite) | Cloudflare Pages CDN |
| API (`/api/*`) | Pages Functions (`functions/api/[[route]].js`) |
| Users + portfolios | D1 database `careerfolio` (`db/schema.sql`) |
| Passwords | PBKDF2-SHA256 (100k iterations) — never stored in plaintext |
| Sessions | HMAC-SHA256 signed tokens (`AUTH_SECRET`), 30-day expiry |
| Public portfolio URLs | `https://<project>.pages.dev/p/<slug>` → served from D1 |

## How the app behaves

- **With the backend**: signup/login hit D1; every portfolio edit syncs to the
  cloud (debounced write-behind queue); published portfolios are served from
  the database to anyone with the public URL.
- **Without the backend** (local `npm run dev`): everything falls back to the
  local demo mode — accounts and portfolios live in localStorage. No code
  paths differ; the app just doesn't sync.

## Local end-to-end test (backend included)

```bash
npm run build
npx wrangler pages dev dist --d1 DB=careerfolio
# then visit http://localhost:8788 — /api/health should return {"ok":true,"db":true}
```

## Environment variables

| Var | Where | Purpose |
|---|---|---|
| `AUTH_SECRET` | Pages secret | Signs session tokens — set before launch |
| `VITE_GEMINI_API_KEY` | build env (optional) | Enables real AI generation client-side |
