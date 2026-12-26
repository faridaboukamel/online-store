"use client";
import { useActionState } from "react";
import { updateOrderStatus } from "@/app/admin/actions";
import type { OrderStatus } from "@/generated/prisma/enums";
import { SubmitButton } from "../SubmitButton";

const BUTTON: Partial<Record<OrderStatus, string>> = {
  PACKED: "Mark as packed",
  SHIPPED: "Mark as shipped",
  DELIVERED: "Mark as delivered",
  CANCELLED: "Cancel order",
};

export function StatusForm({ orderId, from, next }: { orderId: number; from: OrderStatus; next: OrderStatus[] }) {
  const [state, action] = useActionState(updateOrderStatus, {});
  return (
    <form action={action} className="mt-4">
      <input type="hidden" name="orderId" value={orderId} />
      <input type="hidden" name="from" value={from} />
      <div className="flex flex-wrap gap-3">
        {next.map((to) => (
          <SubmitButton key={to} name="to" value={to} className={to === "CANCELLED" ? "btn-quiet min-h-12" : "btn"}>{BUTTON[to]}</SubmitButton>
        ))}
      </div>
      <p role="alert" className="mt-2 font-medium text-henna">{state.error}</p>
    </form>
  );
}
