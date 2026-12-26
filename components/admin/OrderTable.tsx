import Link from "next/link";
import type { Order } from "@/generated/prisma/client";
import type { OrderStatus } from "@/generated/prisma/enums";
import { formatAed } from "@/lib/money";
import { STATUS_LABEL } from "@/lib/order-status";

const BADGE: Record<OrderStatus, string> = {
  PENDING: "bg-white border border-dusk",
  PAID: "bg-saffron",
  PACKED: "bg-sky",
  SHIPPED: "bg-shade text-white",
  DELIVERED: "bg-palm text-white",
  CANCELLED: "border border-line text-dusk",
};

export function StatusBadge({ status }: { status: OrderStatus }) {
  return <span className={`inline-block whitespace-nowrap rounded-sm px-2 py-1 text-sm font-medium ${BADGE[status]}`}>{STATUS_LABEL[status]}</span>;
}

export const formatDate = (date: Date) =>
  date.toLocaleString("en-GB", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Dubai" });

export function OrderTable({ orders }: { orders: Order[] }) {
  if (orders.length === 0) return <p className="mt-4 text-dusk">No orders here.</p>;
  return (
    <table className="mt-4 w-full bg-white text-left">
      <thead className="border-b border-shade">
        <tr>
          <th className="p-3">Order</th>
          <th className="p-3 max-sm:hidden">Placed</th>
          <th className="p-3 max-md:hidden">Payment</th>
          <th className="p-3 text-right">Total</th>
          <th className="p-3">Status</th>
        </tr>
      </thead>
      <tbody>
        {orders.map((order) => (
          <tr key={order.id} className="border-b border-line">
            <td className="p-3"><Link href={`/admin/orders/${order.id}`} className="link">{order.id}, {order.customerName}</Link></td>
            <td className="p-3 max-sm:hidden">{formatDate(order.createdAt)}</td>
            <td className="p-3 max-md:hidden">{order.provider === "MOCK" ? "Mock" : "Stripe test"}</td>
            <td className="p-3 text-right whitespace-nowrap tabular-nums">{formatAed(order.totalFils)}</td>
            <td className="p-3"><StatusBadge status={order.status} /></td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
