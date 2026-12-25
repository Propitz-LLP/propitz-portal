/* ------------------------------------------------------------------ */
/*  Who may edit marketplace data.                                     */
/*                                                                     */
/*  The list lives in the `contributors` table so an admin can change   */
/*  it from the site. This module is the app-side read of that table;   */
/*  the real enforcement is row level security in Postgres, so a role   */
/*  check missed here still cannot write a row.                        */
/* ------------------------------------------------------------------ */

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { roleOf, type Role } from "@/lib/roleOf";

export type { Role };

export type Viewer = {
  id: string;
  email: string;
  role: Role | null;
};

/** The signed-in user and their marketplace role, or null when signed out. */
export async function getViewer(): Promise<Viewer | null> {
  if (!isSupabaseConfigured) return null;

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user?.email) return null;

  return { id: user.id, email: user.email, role: await roleOf(supabase, user.email) };
}

/** Guard for the management screens. Sends people back where they belong. */
export async function requireContributor(): Promise<Viewer> {
  const viewer = await getViewer();
  if (!viewer) redirect("/login?redirect=/account");
  if (!viewer.role) redirect("/account");
  return viewer;
}

/** Stricter guard, for managing the contributor list itself. */
export async function requireAdmin(): Promise<Viewer> {
  const viewer = await requireContributor();
  if (viewer.role !== "admin") redirect("/account");
  return viewer;
}
