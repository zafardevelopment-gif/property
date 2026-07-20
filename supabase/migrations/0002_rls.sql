-- Row Level Security — every table scoped by tenant_id.
-- anon (public site): SELECT active properties/images/settings; INSERT leads + search_alerts.
-- authenticated admin/agent: full CRUD, but only within their own tenant (via profiles.tenant_id).

create or replace function current_tenant_id()
returns uuid as $$
  select tenant_id from profiles where id = auth.uid()
$$ language sql stable security definer set search_path = public;

alter table tenants enable row level security;
alter table profiles enable row level security;
alter table properties enable row level security;
alter table property_images enable row level security;
alter table leads enable row level security;
alter table activities enable row level security;
alter table settings enable row level security;
alter table search_alerts enable row level security;

-- ---------- tenants ----------
create policy "tenants_public_read" on tenants
  for select using (true);

create policy "tenants_admin_update_own" on tenants
  for update using (id = current_tenant_id());

-- ---------- profiles ----------
create policy "profiles_self_read" on profiles
  for select using (id = auth.uid());

create policy "profiles_admin_read_tenant" on profiles
  for select using (tenant_id = current_tenant_id());

create policy "profiles_self_update" on profiles
  for update using (id = auth.uid());

-- ---------- properties ----------
create policy "properties_public_read_active" on properties
  for select using (status = 'ACTIVE');

create policy "properties_admin_all" on properties
  for all using (tenant_id = current_tenant_id())
  with check (tenant_id = current_tenant_id());

-- ---------- property_images ----------
create policy "property_images_public_read" on property_images
  for select using (
    exists (select 1 from properties p where p.id = property_id and p.status = 'ACTIVE')
  );

create policy "property_images_admin_all" on property_images
  for all using (tenant_id = current_tenant_id())
  with check (tenant_id = current_tenant_id());

-- ---------- leads ----------
create policy "leads_public_insert" on leads
  for insert with check (true);

create policy "leads_admin_all" on leads
  for all using (tenant_id = current_tenant_id())
  with check (tenant_id = current_tenant_id());

-- ---------- activities ----------
create policy "activities_admin_all" on activities
  for all using (tenant_id = current_tenant_id())
  with check (tenant_id = current_tenant_id());

-- (public lead+activity inserts happen via a server action using the service role,
--  so no anon insert policy is needed on activities.)

-- ---------- settings ----------
create policy "settings_public_read" on settings
  for select using (true);

create policy "settings_admin_all" on settings
  for all using (tenant_id = current_tenant_id())
  with check (tenant_id = current_tenant_id());

-- ---------- search_alerts ----------
create policy "search_alerts_public_insert" on search_alerts
  for insert with check (true);

create policy "search_alerts_admin_read" on search_alerts
  for select using (tenant_id = current_tenant_id());
