-- Run after migration.sql and owner UUID configuration.
create policy "public_read_portfolio_media"
on storage.objects for select
using (bucket_id = 'portfolio-media');

create policy "owner_upload_portfolio_media"
on storage.objects for insert
to authenticated
with check (
  bucket_id = 'portfolio-media'
  and public.is_owner()
);

create policy "owner_update_portfolio_media"
on storage.objects for update
to authenticated
using (bucket_id = 'portfolio-media' and public.is_owner())
with check (bucket_id = 'portfolio-media' and public.is_owner());

create policy "owner_delete_portfolio_media"
on storage.objects for delete
to authenticated
using (bucket_id = 'portfolio-media' and public.is_owner());
