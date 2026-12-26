import type { Metadata } from "next";
import Link from "next/link";
import { Filters } from "@/components/Filters";
import { ProductCard } from "@/components/ProductCard";
import { findProducts, parseFilters, SORTS, TYPE_LABEL } from "@/lib/catalog";
import { db } from "@/lib/db";

export const metadata: Metadata = { title: "Shop" };

export default async function ShopPage({ searchParams }: PageProps<"/shop">) {
  const filters = parseFilters(await searchParams);
  const [products, scents] = await Promise.all([
    findProducts(filters),
    db.scent.findMany({ orderBy: { name: "asc" } }),
  ]);
  const scent = scents.find((s) => s.slug === filters.scent);

  return (
    <div className="container-page pt-10">
      <h1 className="text-5xl">{scent?.name ?? "All fragrance"}</h1>
      {scent && <p className="mt-3 max-w-xl text-lg">{scent.story}</p>}
      <div className="mt-8 border-y border-line py-5">
        <Filters
          current={filters}
          types={Object.entries(TYPE_LABEL)}
          scents={scents.map((s) => [s.slug, s.name])}
          sorts={Object.entries(SORTS).map(([value, { label }]) => [value, label])}
        />
      </div>
      <p role="status" className="mt-5 text-dusk">
        {products.length} {products.length === 1 ? "product" : "products"}
      </p>
      {products.length === 0 ? (
        <p className="mt-4 text-lg">
          Nothing matches those filters. <Link href="/shop" className="link">Clear them</Link> to see everything.
        </p>
      ) : (
        <div className="mt-5 grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-6 lg:grid-cols-4">
          <h2 className="sr-only">Products</h2>
          {products.map((product) => <ProductCard key={product.id} product={product} />)}
        </div>
      )}
    </div>
  );
}
