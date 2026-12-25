# Verdian Personal Portfolio Ecosystem

This workspace contains:

- `verdian-portfolio/` — public portfolio for GitHub Pages
- `verdian-portfolio-admin/` — owner PWA for Vercel
- `supabase/` — database schema, seed data, RLS and storage policies

## Required setup

1. Create one Supabase project.
2. In Authentication, create only the owner account. Do not enable public signup.
3. Copy the owner UUID.
4. Replace `00000000-0000-0000-0000-000000000000` in `supabase/migration.sql` and rerun owner policy setup.
5. Run `supabase/migration.sql`, then `supabase/storage-policies.sql`.
6. Configure the same project URL and anonymous/publishable key in both applications.
7. Upload the real CV/profile photo/certificates through the admin app.

Never put the Supabase `service_role` key in either frontend or repository.

The migration creates public-read RLS for published content, owner-write RLS for authenticated owner operations, and the `portfolio-media` storage bucket.
