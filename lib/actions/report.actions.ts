"use server";

import { actionError, actionSuccess, getActionContext, type ActionState } from "@/lib/actions/common";

export async function exportReportCsv(): Promise<ActionState<null>> {
  const context = await getActionContext();
  if (!context.success) {
    return actionError(context.error);
  }

  return actionSuccess(null);
}
