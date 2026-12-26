import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { formatDate, StatusBadge } from "@/components/admin/OrderTable";
import { StatusForm } from "@/components/admin/StatusForm";
import { Totals } from "@/components/Totals";
import { requireAdmin } from "@/lib/auth";
import { db } from "@/lib/db";
import { formatAed } from "@/lib/money";
import { NEXT_STATUSES } from "@/lib/order-status";

export const metadata: Metadata = { title: "Order" };

export default async function AdminOrderPage({ params }: PageProps<"/admin/orders/[id]">) {
  await requireAdmin();
  const order = await db.order.findUnique({
    where: { id: Number((await params).id) || 0 },
    include: { lines: true, events: { orderBy: { id: "desc" } } },
  });
  if (!order) notFound();
  const next = NEXT_STATUSES[order.status];

  return (
    <>
      <div className="flex flex-wrap items-center gap-4">
        <h1 className="text-4xl">Order {order.id}</h1>
        <StatusBadge status={order.status} />
      </div>
      {next.length > 0 && <StatusForm orderId={order.id} from={order.status} next={next} />}
      <div className="mt-8 grid gap-10 lg:grid-cols-[2fr_1fr]">
        <section className="h-fit bg-white p-5">
          <h2 className="text-2xl">Items</h2>
          <ul className="my-4 space-y-2">
            {order.lines.map((line) => (
              <li key={line.id} className="flex justify-between gap-4">
                <span>{line.quantity} × {line.name}</span>
                <span className="shrink-0">{formatAed(line.unitPriceFils * line.quantity)}</span>
              </li>
            ))}
          </ul>
          <Totals {...order} />
        </section>
        <div className="space-y-8">
          <section>
            <h2 className="text-2xl">Deliver to</h2>
            <address className="mt-3 not-italic">
              {order.customerName}<br />{order.address}<br />{order.emirate}<br />{order.phone}<br />
              <span className="break-all">{order.email}</span>
            </address>
          </section>
          <section>
            <h2 className="text-2xl">History</h2>
            <ol className="mt-3 border-l-4 border-saffron pl-4">
              {order.events.map((event) => (
                <li key={event.id} className="pb-3">
                  <span className="break-words">{event.message}</span>
                  <span className="block text-sm text-dusk">{formatDate(event.createdAt)}</span>
                </li>
              ))}
            </ol>
          </section>
        </div>
      </div>
    </>
  );
}
