# Deploying StarX Store

## Environment Variables
Set these in your hosting dashboard:
- `NEXT_PUBLIC_WHATSAPP_NUMBER` = `919832268495`
- `ADMIN_PASSWORD` = strong password for `/admin`
- `AUTH_SECRET` = random long string for signing admin cookies

## Option 1: Railway / VPS (Recommended with SQLite)
This app uses Node.js built-in `node:sqlite` (`data/starx-store.db`).
1. Push this folder to a GitHub repository.
2. Create a new project on **Railway** (or a VPS with Node 22+).
3. Set Build Command: `pnpm install && pnpm build`
4. Set Start Command: `pnpm start`
5. Attach a **Persistent Volume** mounted to `/app/data` so your SQLite database is never reset on redeploy.
6. Add the environment variables above.

## Option 2: Vercel (Free Serverless)
Vercel's filesystem is ephemeral, so local SQLite files will reset on redeploy.
To deploy on Vercel with permanent data:
1. Create a free database on **Supabase** / **Neon** (PostgreSQL) or **Turso** (libSQL).
2. Update `src/lib/db.ts` to connect to that database URL.
3. Import your GitHub repo in Vercel and add the environment variables.

## Build Note (Android / Termux)
On Android Termux, run:
```bash
pnpm exec next build --webpack
```
On Linux servers (Railway, Render, Vercel, VPS), standard `pnpm build` works normally.
