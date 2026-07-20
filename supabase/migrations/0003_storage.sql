-- Storage buckets: property-images, site-assets — public read, authenticated write.
-- Objects are namespaced per tenant: property-images/{tenant_id}/... and site-assets/{tenant_id}/...
-- Buckets themselves are created by scripts/setup-storage.ts (Storage API has no SQL migration path).

insert into storage.buckets (id, name, public)
values ('property-images', 'property-images', true)
on conflict (id) do nothing;

insert into storage.buckets (id, name, public)
values ('site-assets', 'site-assets', true)
on conflict (id) do nothing;

create policy "property_images_public_read_objects" on storage.objects
  for select using (bucket_id = 'property-images');

create policy "property_images_admin_write" on storage.objects
  for insert with check (
    bucket_id = 'property-images'
    and (storage.foldername(name))[1] = current_tenant_id()::text
  );

create policy "property_images_admin_update" on storage.objects
  for update using (
    bucket_id = 'property-images'
    and (storage.foldername(name))[1] = current_tenant_id()::text
  );

create policy "property_images_admin_delete" on storage.objects
  for delete using (
    bucket_id = 'property-images'
    and (storage.foldername(name))[1] = current_tenant_id()::text
  );

create policy "site_assets_public_read_objects" on storage.objects
  for select using (bucket_id = 'site-assets');

create policy "site_assets_admin_write" on storage.objects
  for insert with check (
    bucket_id = 'site-assets'
    and (storage.foldername(name))[1] = current_tenant_id()::text
  );

create policy "site_assets_admin_update" on storage.objects
  for update using (
    bucket_id = 'site-assets'
    and (storage.foldername(name))[1] = current_tenant_id()::text
  );

create policy "site_assets_admin_delete" on storage.objects
  for delete using (
    bucket_id = 'site-assets'
    and (storage.foldername(name))[1] = current_tenant_id()::text
  );
