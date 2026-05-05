"use client";

import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";

import { recordPayment } from "@/lib/actions/payment.actions";
import { paymentMethods } from "@/lib/constants/payment-methods";
import type { PaymentInput } from "@/lib/validations/payment.schema";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";

export function PaymentForm({
  defaultValues,
}: {
  defaultValues: PaymentInput;
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const { register, handleSubmit } = useForm<PaymentInput>({
    defaultValues,
  });

  return (
    <form
      onSubmit={handleSubmit((values) => {
        startTransition(async () => {
          const result = await recordPayment(values);
          if (!result.success) {
            toast.error(result.error);
            return;
          }
          toast.success("Payment saved.");
          router.refresh();
        });
      })}
      className="space-y-4"
    >
      <div className="space-y-2">
        <Label htmlFor="amount">Amount</Label>
        <Input id="amount" type="number" step="0.01" {...register("amount", { valueAsNumber: true })} />
      </div>
      <div className="space-y-2">
        <Label htmlFor="payment_date">Payment Date</Label>
        <Input id="payment_date" type="date" {...register("payment_date")} />
      </div>
      <div className="space-y-2">
        <Label htmlFor="method">Method</Label>
        <Select id="method" {...register("method")}>
          {paymentMethods.map((method) => <option key={method.value} value={method.value}>{method.label}</option>)}
        </Select>
      </div>
      <div className="space-y-2">
        <Label htmlFor="reference_number">Reference Number</Label>
        <Input id="reference_number" {...register("reference_number")} />
      </div>
      <div className="space-y-2">
        <Label htmlFor="notes">Notes</Label>
        <Textarea id="notes" {...register("notes")} />
      </div>
      <Button disabled={pending}>{pending ? "Saving..." : "Record Payment"}</Button>
    </form>
  );
}
