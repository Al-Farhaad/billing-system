"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { toast } from "sonner";

import { recordPayment } from "@/lib/actions/payment.actions";
import { paymentMethods } from "@/lib/constants/payment-methods";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";

export function PaymentDialog({
  invoiceId,
  shopkeeperId,
  defaultAmount,
}: {
  invoiceId: string;
  shopkeeperId: string;
  defaultAmount: number;
}) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [pending, startTransition] = useTransition();

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild><Button variant="outline">Record Payment</Button></DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Record payment</DialogTitle>
          <DialogDescription>Apply a collection against this invoice.</DialogDescription>
        </DialogHeader>
        <form
          action={(formData) => {
            startTransition(async () => {
              const result = await recordPayment({
                invoice_id: invoiceId,
                shopkeeper_id: shopkeeperId,
                amount: Number(formData.get("amount")),
                payment_date: String(formData.get("payment_date")),
                method: String(formData.get("method")) as "cash" | "bank_transfer" | "upi" | "cheque",
                reference_number: String(formData.get("reference_number") || ""),
                notes: String(formData.get("notes") || ""),
              });

              if (!result.success) {
                toast.error(result.error);
                return;
              }

              toast.success("Payment recorded.");
              setOpen(false);
              router.refresh();
            });
          }}
          className="space-y-4"
        >
          <div className="space-y-2">
            <Label htmlFor="amount">Amount</Label>
            <Input id="amount" name="amount" type="number" step="0.01" defaultValue={defaultAmount} required />
          </div>
          <div className="space-y-2">
            <Label htmlFor="payment_date">Date</Label>
            <Input id="payment_date" name="payment_date" type="date" defaultValue={new Date().toISOString().slice(0, 10)} required />
          </div>
          <div className="space-y-2">
            <Label htmlFor="method">Method</Label>
            <Select id="method" name="method" defaultValue="cash">
              {paymentMethods.map((method) => <option key={method.value} value={method.value}>{method.label}</option>)}
            </Select>
          </div>
          <div className="space-y-2">
            <Label htmlFor="reference_number">Reference Number</Label>
            <Input id="reference_number" name="reference_number" />
          </div>
          <div className="space-y-2">
            <Label htmlFor="notes">Notes</Label>
            <Textarea id="notes" name="notes" />
          </div>
          <Button disabled={pending}>{pending ? "Saving..." : "Record Payment"}</Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
