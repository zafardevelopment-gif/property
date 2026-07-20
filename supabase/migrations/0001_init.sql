-- PRIME. Estates & Plots — Phase 1 schema (multi-tenant SaaS-ready)
-- Every business table carries tenant_id so Phase 2 (multi-tenant SaaS) needs no schema rework.

create extension if not exists "pgcrypto";

-- ============== ENUMS ==============
create type tenant_plan as enum ('TRIAL', 'BASIC', 'PRO');
create type tenant_status as enum ('ACTIVE', 'SUSPENDED');
create type profile_role as enum ('ADMIN', 'AGENT');
create type property_type as enum ('FLAT', 'PLOT', 'VILLA', 'SHOP');
create type property_purpose as enum ('SALE', 'RENT');
create type property_status as enum ('ACTIVE', 'SOLD', 'DRAFT');
create type fair_tag as enum ('FAIR', 'ABOVE');
create type furnishing_type as enum ('FURNISHED', 'SEMI_FURNISHED', 'UNFURNISHED');
create type lead_source as enum ('ENQUIRY', 'SITE_VISIT', 'ALERT', 'LIST_WITH_US', 'WHATSAPP', 'WALK_IN', 'MANUAL');
create type lead_stage as enum ('NEW', 'CONTACTED', 'SITE_VISIT', 'NEGOTIATION', 'CLOSED_WON', 'CLOSED_LOST');
create type lead_rating as enum ('HOT', 'WARM', 'COLD');
create type activity_type as enum ('NOTE', 'CALL', 'WHATSAPP', 'EMAIL', 'VISIT', 'STAGE_CHANGE', 'SYSTEM');

-- ============== TENANTS ==============
create table tenants (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  logo_url text,
  custom_domain text unique,
  plan tenant_plan not null default 'TRIAL',
  status tenant_status not null default 'ACTIVE',
  created_at timestamptz not null default now()
);

-- ============== PROFILES (extends auth.users) ==============
create table profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  tenant_id uuid not null references tenants(id) on delete cascade,
  name text not null,
  role profile_role not null default 'AGENT',
  created_at timestamptz not null default now()
);
create index profiles_tenant_id_idx on profiles(tenant_id);

-- ============== PROPERTIES ==============
create table properties (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references tenants(id) on delete cascade,
  title text not null,
  slug text not null,
  type property_type not null,
  purpose property_purpose not null,
  price numeric not null,
  locality text not null,
  city text not null,
  sqft integer,
  beds integer default 0,
  baths integer default 0,
  furnishing furnishing_type,
  description text,
  amenities jsonb not null default '[]',
  specs jsonb not null default '{}',
  featured boolean not null default false,
  verified boolean not null default true,
  status property_status not null default 'ACTIVE',
  fair_tag fair_tag not null default 'FAIR',
  match_score integer default 80,
  created_at timestamptz not null default now(),
  unique (tenant_id, slug)
);
create index properties_tenant_id_idx on properties(tenant_id);
create index properties_status_idx on properties(tenant_id, status);

-- ============== PROPERTY IMAGES ==============
create table property_images (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references tenants(id) on delete cascade,
  property_id uuid not null references properties(id) on delete cascade,
  storage_path text not null,
  public_url text not null,
  sort_order integer not null default 0,
  is_primary boolean not null default false,
  created_at timestamptz not null default now()
);
create index property_images_tenant_id_idx on property_images(tenant_id);
create index property_images_property_id_idx on property_images(property_id);

-- ============== LEADS ==============
create table leads (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references tenants(id) on delete cascade,
  name text not null,
  phone text,
  email text,
  message text,
  source lead_source not null default 'MANUAL',
  property_id uuid references properties(id) on delete set null,
  stage lead_stage not null default 'NEW',
  rating lead_rating default 'WARM',
  assigned_to uuid references profiles(id) on delete set null,
  budget numeric,
  expected_value numeric,
  next_follow_up date,
  visit_date date,
  lost_reason text,
  created_at timestamptz not null default now()
);
create index leads_tenant_id_idx on leads(tenant_id);
create index leads_phone_idx on leads(tenant_id, phone);
create index leads_stage_idx on leads(tenant_id, stage);

-- ============== ACTIVITIES ==============
create table activities (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references tenants(id) on delete cascade,
  lead_id uuid not null references leads(id) on delete cascade,
  type activity_type not null,
  text text not null,
  user_id uuid references profiles(id) on delete set null,
  created_at timestamptz not null default now()
);
create index activities_tenant_id_idx on activities(tenant_id);
create index activities_lead_id_idx on activities(lead_id);

-- ============== SETTINGS (one row per tenant) ==============
create table settings (
  tenant_id uuid primary key references tenants(id) on delete cascade,
  data jsonb not null default '{}',
  updated_at timestamptz not null default now()
);

-- ============== SEARCH ALERTS ==============
create table search_alerts (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references tenants(id) on delete cascade,
  email text not null,
  filters jsonb not null default '{}',
  created_at timestamptz not null default now()
);
create index search_alerts_tenant_id_idx on search_alerts(tenant_id);

-- ============== updated_at helper ==============
create or replace function set_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

create trigger settings_set_updated_at
before update on settings
for each row execute function set_updated_at();
