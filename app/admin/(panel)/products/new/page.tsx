import type { Metadata } from "next";
import { ProductForm } from "@/components/admin/ProductForm";
import { requireAdmin } from "@/lib/auth";
import { TYPE_LABEL } from "@/lib/catalog";
import { db } from "@/lib/db";

export const metadata: Metadata = { title: "Add a product" };

export default async function NewProductPage() {
  await requireAdmin();
  const scents = await db.scent.findMany({ orderBy: { name: "asc" } });
  return (
    <div className="max-w-2xl">
      <h1 className="text-4xl">Add a product</h1>
      <p className="mt-3 mb-6">The picture is drawn from the type and scent you choose. Stock starts at 0, and you add it on the next page.</p>
      <ProductForm types={Object.entries(TYPE_LABEL)} scents={scents.map((s) => [String(s.id), s.name])} />
    </div>
  );
}
