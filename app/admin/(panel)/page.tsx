import Link from "next/link";
import { OrderTable } from "@/components/admin/OrderTable";
import { LOW_STOCK } from "@/components/StockNote";
import { requireAdmin } from "@/lib/auth";
import { db } from "@/lib/db";
import { formatAed } from "@/lib/money";

export default async function AdminHome() {
  await requireAdmin();
  const [toPack, toShip, paid, lowStock] = await Promise.all([
    db.order.findMany({ where: { status: "PAID" }, orderBy: { id: "asc" } }),
    db.order.count({ where: { status: "PACKED" } }),
    db.order.aggregate({
      where: { status: { in: ["PAID", "PACKED", "SHIPPED", "DELIVERED"] } },
      _sum: { totalFils: true },
      _count: true,
    }),
    db.product.findMany({ where: { active: true, stock: { lte: LOW_STOCK } }, orderBy: { stock: "asc" } }),
  ]);
  const figures = [
    ["To pack", toPack.length],
    ["To ship", toShip],
    ["Paid orders", paid._count],
    ["Demo sales", formatAed(paid._sum.totalFils ?? 0)],
  ];

  return (
    <>
      <h1 className="text-4xl">Overview</h1>
      <dl className="mt-6 grid grid-cols-2 border-y border-shade lg:grid-cols-4">
        {figures.map(([label, value]) => (
          <div key={label} className="flex flex-col-reverse py-5 pr-4">
            <dt className="text-dusk">{label}</dt>
            <dd className="font-display text-4xl font-medium">{value}</dd>
          </div>
        ))}
      </dl>
      <div className="mt-10 grid gap-10 lg:grid-cols-[2fr_1fr]">
        <section>
          <h2 className="text-2xl">Pack next</h2>
          <OrderTable orders={toPack} />
        </section>
        <section>
          <h2 className="text-2xl">Low stock</h2>
          {lowStock.length === 0 && <p className="mt-4 text-dusk">Every product has more than {LOW_STOCK} left.</p>}
          <ul className="mt-4 bg-white">
            {lowStock.map((product) => (
              <li key={product.id} className="flex justify-between gap-4 border-b border-line p-3">
                <Link href={`/admin/products/${product.id}`} className="link">{product.name}</Link>
                <span className="font-medium text-henna">{product.stock === 0 ? "Sold out" : `${product.stock} left`}</span>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </>
  );
}
