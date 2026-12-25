# Verdian Portfolio

Public, responsive portfolio for M. Verdian Yuda Kelana.

## Stack

- React + TypeScript + Vite
- Supabase published documentation
- GitHub Pages

## Local setup

```bash
npm install
cp .env.example .env
npm run dev
```

Set `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`. Static LinkedIn/profile content remains available if Supabase is not configured.

## GitHub Pages

1. Create/use the repository `verdian-portfolio`.
2. Enable Pages in repository Settings → Pages → Source: GitHub Actions.
3. Add `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` as Actions secrets.
4. Push `main`.

The Vite base path is `/verdian-portfolio/`. Update `vite.config.ts` if the repository name changes.

## Supabase

Apply `../supabase/migration.sql`, then `../supabase/storage-policies.sql`. Replace the owner UUID placeholder in the migration with the owner Auth user UUID.

The app reads only `is_published=true` documentation through public RLS.
