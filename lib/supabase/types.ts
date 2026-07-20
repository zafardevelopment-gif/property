// Hand-written to match supabase/migrations/*. Regenerate with
// `npx supabase gen types typescript` once the project is linked, if preferred.

export type TenantPlan = "TRIAL" | "BASIC" | "PRO";
export type TenantStatus = "ACTIVE" | "SUSPENDED";
export type ProfileRole = "ADMIN" | "AGENT";
export type PropertyType = "FLAT" | "PLOT" | "VILLA" | "SHOP";
export type PropertyPurpose = "SALE" | "RENT";
export type PropertyStatus = "ACTIVE" | "SOLD" | "DRAFT";
export type FairTag = "FAIR" | "ABOVE";
export type FurnishingType = "FURNISHED" | "SEMI_FURNISHED" | "UNFURNISHED";
export type LeadSource =
  | "ENQUIRY"
  | "SITE_VISIT"
  | "ALERT"
  | "LIST_WITH_US"
  | "WHATSAPP"
  | "WALK_IN"
  | "MANUAL";
export type LeadStage =
  | "NEW"
  | "CONTACTED"
  | "SITE_VISIT"
  | "NEGOTIATION"
  | "CLOSED_WON"
  | "CLOSED_LOST";
export type LeadRating = "HOT" | "WARM" | "COLD";
export type ActivityType =
  | "NOTE"
  | "CALL"
  | "WHATSAPP"
  | "EMAIL"
  | "VISIT"
  | "STAGE_CHANGE"
  | "SYSTEM";

export interface Tenant {
  id: string;
  name: string;
  slug: string;
  logo_url: string | null;
  custom_domain: string | null;
  plan: TenantPlan;
  status: TenantStatus;
  created_at: string;
}

export interface Profile {
  id: string;
  tenant_id: string;
  name: string;
  role: ProfileRole;
  created_at: string;
}

export interface PropertySpecs {
  [key: string]: string | number | undefined;
}

export interface Property {
  id: string;
  tenant_id: string;
  title: string;
  slug: string;
  type: PropertyType;
  purpose: PropertyPurpose;
  price: number;
  locality: string;
  city: string;
  sqft: number | null;
  beds: number;
  baths: number;
  furnishing: FurnishingType | null;
  description: string | null;
  amenities: string[];
  specs: PropertySpecs;
  featured: boolean;
  verified: boolean;
  status: PropertyStatus;
  fair_tag: FairTag;
  match_score: number;
  created_at: string;
}

export interface PropertyImage {
  id: string;
  tenant_id: string;
  property_id: string;
  storage_path: string;
  public_url: string;
  sort_order: number;
  is_primary: boolean;
  created_at: string;
}

export interface Lead {
  id: string;
  tenant_id: string;
  name: string;
  phone: string | null;
  email: string | null;
  message: string | null;
  source: LeadSource;
  property_id: string | null;
  stage: LeadStage;
  rating: LeadRating | null;
  assigned_to: string | null;
  budget: number | null;
  expected_value: number | null;
  next_follow_up: string | null;
  visit_date: string | null;
  lost_reason: string | null;
  created_at: string;
}

export interface Activity {
  id: string;
  tenant_id: string;
  lead_id: string;
  type: ActivityType;
  text: string;
  user_id: string | null;
  created_at: string;
}

export interface ThemeSettings {
  primary: string;
  accent: string;
  background: string;
}

export interface StatItem {
  label: string;
  value: string;
}

export interface TestimonialItem {
  id: string;
  name: string;
  role: string;
  text: string;
  rating: number;
}

export interface SettingsData {
  brandName: string;
  tagline: string;
  logoUrl: string | null;
  phone: string;
  whatsapp: string;
  email: string;
  address: string;
  city: string;
  reraNumber: string;
  socialLinks: { platform: string; url: string }[];
  heroImageUrl: string | null;
  heroHeadline: string;
  heroSubheadline: string;
  heroEyebrow: string;
  theme: ThemeSettings;
  stats: StatItem[];
  testimonials: TestimonialItem[];
  footerAbout: string;
  footerDisclaimer: string;
}

export interface Settings {
  tenant_id: string;
  data: SettingsData;
  updated_at: string;
}

export interface SearchAlert {
  id: string;
  tenant_id: string;
  email: string;
  filters: Record<string, unknown>;
  created_at: string;
}

// `Flat<T>` is a homomorphic mapped type that copies an interface's members into a fresh
// plain object type. This matters because TypeScript's `interface` declarations (unlike
// mapped/`type` object literals) do NOT structurally satisfy `Record<string, unknown>` —
// so without this, none of our Row/Insert/Update types would satisfy postgrest-js's
// `GenericTable` constraint, `Database['public']` would silently fail to satisfy
// `GenericSchema`, and every `.from(...).insert(...)/.update(...)` call across the app
// would infer `never` (a real, pre-existing bug: it surfaced project-wide in
// `tsc --noEmit` as "Argument ... not assignable to parameter of type 'never'" on every
// server action). A plain intersection (`T & {}`) does NOT fix this — it must be mapped.
type Flat<T> = { [K in keyof T]: T[K] };

// Minimal Supabase Database shape (hand-maintained, not exhaustive typed query builder).
// Each table also carries an empty `Relationships` array and the schema declares empty
// `Views`/`Functions` maps solely so this shape satisfies postgrest-js's `GenericSchema`
// constraint (it structurally requires those keys).
export interface Database {
  public: {
    Tables: {
      tenants: {
        Row: Flat<Tenant>;
        Insert: Flat<Partial<Tenant>>;
        Update: Flat<Partial<Tenant>>;
        Relationships: [];
      };
      profiles: {
        Row: Flat<Profile>;
        Insert: Flat<Partial<Profile>>;
        Update: Flat<Partial<Profile>>;
        Relationships: [];
      };
      properties: {
        Row: Flat<Property>;
        Insert: Flat<Partial<Property>>;
        Update: Flat<Partial<Property>>;
        Relationships: [];
      };
      property_images: {
        Row: Flat<PropertyImage>;
        Insert: Flat<Partial<PropertyImage>>;
        Update: Flat<Partial<PropertyImage>>;
        Relationships: [];
      };
      leads: {
        Row: Flat<Lead>;
        Insert: Flat<Partial<Lead>>;
        Update: Flat<Partial<Lead>>;
        Relationships: [];
      };
      activities: {
        Row: Flat<Activity>;
        Insert: Flat<Partial<Activity>>;
        Update: Flat<Partial<Activity>>;
        Relationships: [];
      };
      settings: {
        Row: Flat<Settings>;
        Insert: Flat<Partial<Settings>>;
        Update: Flat<Partial<Settings>>;
        Relationships: [];
      };
      search_alerts: {
        Row: Flat<SearchAlert>;
        Insert: Flat<Partial<SearchAlert>>;
        Update: Flat<Partial<SearchAlert>>;
        Relationships: [];
      };
    };
    Views: Record<string, never>;
    Functions: Record<string, never>;
  };
}
