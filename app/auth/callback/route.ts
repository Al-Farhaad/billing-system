import { NextResponse } from "next/server";

import { createSupabaseServerClient, ensureUserInitialized } from "@/lib/supabase/server";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const code = url.searchParams.get("code");
  const next = url.searchParams.get("next") ?? "/dashboard";

  if (code) {
    const supabase = await createSupabaseServerClient();
    const { data } = await supabase.auth.exchangeCodeForSession(code);
    if (data.user) {
      await ensureUserInitialized(data.user.id, supabase);
    }
  }

  return NextResponse.redirect(new URL(next, url.origin));
}
