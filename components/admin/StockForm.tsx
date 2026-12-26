"use client";
import { useActionState } from "react";
import { adjustStock } from "@/app/admin/actions";
import { Field } from "../Field";
import { SubmitButton } from "../SubmitButton";

export function StockForm({ productId }: { productId: number }) {
  const [state, action] = useActionState(adjustStock, {});
  return (
    <form action={action} className="mt-4 space-y-4">
      <input type="hidden" name="productId" value={productId} />
      <Field label="Change by" name="delta" type="number" step="1" required hint="Use a minus sign to remove, such as -2." />
      <Field label="Reason" name="reason" required maxLength={80} placeholder="Delivery, damaged, recount" />
      <SubmitButton className="btn-quiet" busyText="Saving">Change stock</SubmitButton>
      <p role="status" className={state.error ? "font-medium text-henna" : "font-medium text-palm"}>{state.error ?? state.ok}</p>
    </form>
  );
}
