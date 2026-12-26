import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { formatDate } from "@/components/admin/OrderTable";
import { ProductForm } from "@/components/admin/ProductForm";
import { StockForm } from "@/components/admin/StockForm";
import { requireAdmin } from "@/lib/auth";
import { TYPE_LABEL } from "@/lib/catalog";
import { db } from "@/lib/db";

export const metadata: Metadata = { title: "Edit product" };

export default async function EditProductPage({ params }: PageProps<"/admin/products/[id]">) {
  await requireAdmin();
  const [product, scents] = await Promise.all([
    db.product.findUnique({
      where: { id: Number((await params).id) || 0 },
      include: { movements: { orderBy: { id: "desc" }, take: 10 } },
    }),
    db.scent.findMany({ orderBy: { name: "asc" } }),
  ]);
  if (!product) notFound();

  return (
    <>
      <h1 className="text-4xl">{product.name}</h1>
      {product.active && <Link href={`/products/${product.slug}`} className="link mt-2 inline-block">View in shop</Link>}
      <div className="mt-8 grid gap-12 lg:grid-cols-[3fr_2fr]">
        <ProductForm
          initial={{
            id: String(product.id),
            name: product.name,
            size: product.size,
            description: product.description,
            price: String(product.priceFils / 100),
            type: product.type,
            scentId: String(product.scentId),
            active: product.active ? "on" : "",
          }}
          types={Object.entries(TYPE_LABEL)}
          scents={scents.map((s) => [String(s.id), s.name])}
        />
        <section className="h-fit bg-white p-6">
          <h2 className="text-2xl">Stock: {product.stock}</h2>
          <StockForm productId={product.id} />
          <h3 className="mt-6 text-xl">Latest changes</h3>
          <ul className="mt-2">
            {product.movements.map((movement) => (
              <li key={movement.id} className="flex gap-4 border-t border-line py-2">
                <span className="w-10 shrink-0 text-right font-medium tabular-nums">{movement.delta > 0 ? "+" : ""}{movement.delta}</span>
                <span>
                  {movement.orderId ? <Link href={`/admin/orders/${movement.orderId}`} className="link">{movement.reason}</Link> : movement.reason}
                  <span className="block text-sm text-dusk">{formatDate(movement.createdAt)}</span>
                </span>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </>
  );
}
