import Link from "next/link";
import { HouseSection } from "@/components/HouseSection";
import { ProductCard } from "@/components/ProductCard";
import { findProducts, parseFilters } from "@/lib/catalog";
import { db } from "@/lib/db";

export default async function HomePage() {
  const [scents, products] = await Promise.all([db.scent.findMany(), findProducts(parseFilters({}))]);

  return (
    <>
      <section className="overflow-hidden bg-sky">
        <div className="container-page grid items-end gap-x-10 pt-12 xl:grid-cols-[5fr_8fr] xl:pt-8">
          <div className="relative z-10 pb-12">
            <h1 className="text-5xl leading-[1.05] sm:text-6xl">Fragrance for houses that breathe</h1>
            <p className="mt-5 max-w-md text-lg">
              A malqaf is a windcatcher: a tower that pulls the breeze down through every room. We make six scents to travel with it.
            </p>
            <Link href="/shop" className="btn mt-7">Shop all fragrance</Link>
          </div>
          <HouseSection scents={scents} />
        </div>
      </section>

      <section className="container-page mt-20">
        <h2 className="text-4xl">Find a scent by room</h2>
        <ul className="mt-6 grid border-t border-shade sm:grid-cols-2 sm:gap-x-10 lg:grid-cols-3">
          {scents.map((scent) => (
            <li key={scent.id} className="border-b border-line">
              <Link href={`/shop?scent=${scent.slug}`} className="group flex h-full gap-4 py-5">
                <span className="w-3 shrink-0" style={{ background: scent.colorMid }} />
                <span>
                  <span className="text-dusk">{scent.room}</span>
                  <span className="block font-display text-2xl font-medium decoration-saffron decoration-2 underline-offset-4 group-hover:underline">{scent.name}</span>
                  <span className="mt-1 block">{scent.story}</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section className="container-page mt-20">
        <div className="flex flex-wrap items-baseline justify-between gap-4">
          <h2 className="text-4xl">On the shelf</h2>
          <Link href="/shop" className="link">See all {products.length} products</Link>
        </div>
        <div className="mt-6 grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-6 lg:grid-cols-4">
          {products.slice(0, 4).map((product) => <ProductCard key={product.id} product={product} />)}
        </div>
      </section>
    </>
  );
}
