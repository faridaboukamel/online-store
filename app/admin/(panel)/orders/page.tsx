import type { Metadata } from "next";
import Link from "next/link";
import { OrderTable } from "@/components/admin/OrderTable";
import { OrderStatus } from "@/generated/prisma/enums";
import { requireAdmin } from "@/lib/auth";
import { db } from "@/lib/db";
import { STATUS_LABEL } from "@/lib/order-status";

export const metadata: Metadata = { title: "Orders" };
const PAGE_SIZE = 50;

export default async function OrdersPage({ searchParams }: PageProps<"/admin/orders">) {
  await requireAdmin();
  const { status } = await searchParams;
  const selected = Object.values(OrderStatus).find((s) => s === status);
  const orders = await db.order.findMany({ where: { status: selected }, orderBy: { id: "desc" }, take: PAGE_SIZE });
  const tabs = [undefined, ...Object.values(OrderStatus)];

  return (
    <>
      <h1 className="text-4xl">Orders</h1>
      <nav aria-label="Filter by status" className="mt-5 flex flex-wrap gap-2">
        {tabs.map((tab) => (
          <Link
            key={tab ?? "all"}
            href={tab ? `/admin/orders?status=${tab}` : "/admin/orders"}
            aria-current={tab === selected ? "page" : undefined}
            className="btn-quiet aria-[current]:bg-shade aria-[current]:text-white"
          >
            {tab ? STATUS_LABEL[tab] : "All"}
          </Link>
        ))}
      </nav>
      <OrderTable orders={orders} />
      {orders.length === PAGE_SIZE && <p className="mt-3 text-dusk">Showing the newest {PAGE_SIZE}.</p>}
    </>
  );
}
