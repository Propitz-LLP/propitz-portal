import type { SupabaseClient } from "@supabase/supabase-js";

export type Role = "admin" | "contributor";

/**
 * The role an email address has, or null for everyone else. Takes the
 * client so it also works in the proxy and straight after signing in,
 * where lib/roles.ts cannot be used.
 */
export async function roleOf(supabase: SupabaseClient, email: string | null | undefined): Promise<Role | null> {
  if (!email) return null;

  // A missing table (migration not run yet) or a row that isn't there both
  // mean the same thing to the app: no role.
  const { data } = await supabase
    .from("contributors")
    .select("role")
    .eq("email", email.toLowerCase())
    .maybeSingle();

  const role = data?.role;
  return role === "admin" || role === "contributor" ? role : null;
}
