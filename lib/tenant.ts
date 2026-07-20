import { headers } from "next/headers";
import { createClient } from "./supabase/server";
import type { Tenant } from "./supabase/types";

/**
 * Resolves the current tenant for the incoming request.
 *
 * Phase 2/3 TODO: once custom domains + subdomains are onboarded, this reads the
 * `host` header, strips the root domain to get a subdomain, and looks up
 * tenants.custom_domain / tenants.slug first. Until then every request falls back
 * to DEFAULT_TENANT_SLUG so the app behaves as a single-tenant site.
 */
export async function resolveTenant(): Promise<Tenant | null> {
  const headerList = await headers();
  const host = headerList.get("host") ?? "";
  const supabase = await createClient();

  // TODO(Phase 2): match host against tenants.custom_domain, then subdomain against tenants.slug.
  void host;

  const slug = process.env.DEFAULT_TENANT_SLUG ?? "prime-estates";

  const { data } = await supabase
    .from("tenants")
    .select("*")
    .eq("slug", slug)
    .single();

  return (data as Tenant) ?? null;
}

export async function requireTenantId(): Promise<string> {
  const tenant = await resolveTenant();
  if (!tenant) throw new Error("No tenant resolved for this request");
  return tenant.id;
}
