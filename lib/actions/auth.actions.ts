"use server";

import { redirect } from "next/navigation";
import { createClient } from "@supabase/supabase-js";

import { createSupabaseServerClient, ensureUserInitialized } from "@/lib/supabase/server";
import type { Database } from "@/types/database.types";

export async function signInWithPassword(formData: FormData) {
  const email = String(formData.get("email") ?? "");
  const password = String(formData.get("password") ?? "");
  const redirectTo = String(formData.get("redirectTo") ?? "/dashboard");
  const supabase = await createSupabaseServerClient();

  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });

  if (error || !data.user) {
    redirect(`/auth/login?error=${encodeURIComponent("Invalid email or password.")}`);
  }

  await ensureUserInitialized(data.user.id, supabase);
  redirect(redirectTo);
}

export async function signOut() {
  const supabase = await createSupabaseServerClient();
  await supabase.auth.signOut();
  redirect("/auth/login");
}

export async function updatePassword(formData: FormData) {
  const password = String(formData.get("password") ?? "");
  const supabase = await createSupabaseServerClient();
  await supabase.auth.updateUser({ password });
  redirect("/settings");
}

export async function deleteCurrentAccount() {
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user || !process.env.SUPABASE_SERVICE_ROLE_KEY) {
    redirect("/auth/login");
  }

  const adminClient = createClient<Database>(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY,
  );

  await adminClient.auth.admin.deleteUser(user.id);
  await supabase.auth.signOut();
  redirect("/auth/login");
}
