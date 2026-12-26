import { formatAed } from "@/lib/money";

export function Totals({ subtotalFils, shippingFils, totalFils }: { subtotalFils: number; shippingFils: number; totalFils: number }) {
  return (
    <dl className="space-y-2">
      <div className="flex justify-between"><dt>Subtotal</dt><dd>{formatAed(subtotalFils)}</dd></div>
      <div className="flex justify-between"><dt>Delivery</dt><dd>{shippingFils === 0 ? "Free" : formatAed(shippingFils)}</dd></div>
      <div className="flex justify-between border-t border-shade pt-3 text-xl font-medium"><dt>Total</dt><dd>{formatAed(totalFils)}</dd></div>
    </dl>
  );
}
