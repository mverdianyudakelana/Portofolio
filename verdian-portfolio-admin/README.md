# Verdian Portfolio Admin

Private PWA for managing the Verdian portfolio.

## Setup

```bash
npm install
cp .env.example .env
npm run dev
```

Configure `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`.

## Authentication

Public registration is intentionally absent. Create the owner account in Supabase Authentication, then replace the placeholder UUID in `../supabase/migration.sql` with that account UUID and rerun the owner policies.

## PWA

`vite-plugin-pwa` generates `manifest.webmanifest` and an auto-update service worker. Deploy to Vercel as a Vite application.

## Deployment

1. Import this repository/app into Vercel.
2. Set the two VITE environment variables.
3. Deploy with the default Vite build (`npm run build`, `dist`).
4. Open over HTTPS and use browser install/Home Screen controls.

## Upload limits

Documentation uploads accept JPEG, PNG, WebP, AVIF, PDF, MP4 and WebM. The Supabase bucket limit is 50 MB. Move large videos to YouTube/Google Drive and store an embed URL instead.
