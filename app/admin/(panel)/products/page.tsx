import type { Metadata } from "next";
import Link from "next/link";
import { LOW_STOCK } from "@/components/StockNote";
import { requireAdmin } from "@/lib/auth";
import { TYPE_LABEL } from "@/lib/catalog";
import { db } from "@/lib/db";
import { formatAed } from "@/lib/money";

export const metadata: Metadata = { title: "Products" };

export default async function AdminProductsPage() {
  await requireAdmin();
  const products = await db.product.findMany({ orderBy: [{ active: "desc" }, { name: "asc" }] });
  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-4xl">Products</h1>
        <Link href="/admin/products/new" className="btn">Add a product</Link>
      </div>
      <table className="mt-6 w-full bg-white text-left">
        <thead className="border-b border-shade">
          <tr>
            <th className="p-3">Name</th>
            <th className="p-3 max-sm:hidden">Type</th>
            <th className="p-3 text-right">Price</th>
            <th className="p-3 text-right">Stock</th>
            <th className="p-3 max-sm:hidden">Shown in shop</th>
          </tr>
        </thead>
        <tbody>
          {products.map((product) => (
            <tr key={product.id} className="border-b border-line">
              <td className="p-3"><Link href={`/admin/products/${product.id}`} className="link">{product.name}</Link></td>
              <td className="p-3 max-sm:hidden">{TYPE_LABEL[product.type]}</td>
              <td className="p-3 text-right whitespace-nowrap tabular-nums">{formatAed(product.priceFils)}</td>
              <td className={`p-3 text-right tabular-nums ${product.stock <= LOW_STOCK ? "font-medium text-henna" : ""}`}>{product.stock}</td>
              <td className="p-3 max-sm:hidden">{product.active ? "Yes" : "Hidden"}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </>
  );
}
