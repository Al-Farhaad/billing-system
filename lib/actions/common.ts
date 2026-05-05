import { revalidatePath } from "next/cache";

import { createSupabaseServerClient } from "@/lib/supabase/server";

export interface ActionState<T> {
  success: boolean;
  error?: string;
  data?: T;
}

export async function getActionContext() {
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error || !user) {
    return {
      success: false as const,
      error: "Your session has expired. Please sign in again.",
    };
  }

  return {
    success: true as const,
    supabase,
    user,
  };
}

export function actionError<T>(error: string): ActionState<T> {
  return { success: false, error };
}

export function actionSuccess<T>(data?: T): ActionState<T> {
  return { success: true, data };
}

export function revalidateRoutes(paths: string[]) {
  paths.forEach((path) => revalidatePath(path));
}
