import { createSupabaseServerClient } from "@/lib/supabase/server";

export async function generateInvoiceNumber(userId: string) {
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase.rpc("get_next_invoice_number", {
    p_user_id: userId,
  });

  if (error) {
    return null;
  }

  return data;
}
