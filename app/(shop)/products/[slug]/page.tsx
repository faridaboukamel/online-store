import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { cache } from "react";
import { AddToCart } from "@/components/AddToCart";
import { ProductArt } from "@/components/ProductArt";
import { ProductCard } from "@/components/ProductCard";
import { StockNote } from "@/components/StockNote";
import { MAX_PER_ITEM } from "@/lib/cart";
import { TYPE_LABEL } from "@/lib/catalog";
import { db } from "@/lib/db";
import { FREE_SHIPPING_FROM_FILS, formatAed } from "@/lib/money";

const getProduct = cache((slug: string) =>
  db.product.findUnique({ where: { slug, active: true }, include: { scent: true } }),
);

export async function generateMetadata({ params }: PageProps<"/products/[slug]">): Promise<Metadata> {
  return { title: (await getProduct((await params).slug))?.name ?? "Not found" };
}

export default async function ProductPage({ params }: PageProps<"/products/[slug]">) {
  const product = await getProduct((await params).slug);
  if (!product) notFound();
  const { scent } = product;
  const sameScent = await db.product.findMany({
    where: { scentId: scent.id, active: true, id: { not: product.id } },
    include: { scent: true },
  });
  const notes = [
    ["First ten minutes", scent.topNotes, scent.colorPale],
    ["The next hour", scent.heartNotes, scent.colorMid],
    ["What stays in the room", scent.baseNotes, scent.colorDeep],
  ];

  return (
    <div className="container-page pt-6 sm:pt-10">
      <div className="grid gap-8 md:grid-cols-2 lg:gap-16">
        <ProductArt type={product.type} scent={scent} label={`Drawing of ${product.name}`} className="aspect-square w-full rounded-sm md:aspect-5/6" />
        <div className="md:py-4">
          <p className="text-dusk">{TYPE_LABEL[product.type]}, {product.size}</p>
          <h1 className="mt-1 text-5xl">{product.name}</h1>
          <p className="mt-3 text-2xl">{formatAed(product.priceFils)}</p>
          <StockNote stock={product.stock} />
          <p className="mt-5 max-w-prose text-lg">{scent.story}</p>
          <p className="mt-3 max-w-prose">{product.description}</p>
          <AddToCart productId={product.id} max={Math.min(product.stock, MAX_PER_ITEM)} />
          <p className="mt-3 text-sm text-dusk">Free delivery from {formatAed(FREE_SHIPPING_FROM_FILS)}.</p>

          <h2 className="mt-10 text-2xl">How it moves through a room</h2>
          <dl className="mt-4">
            {notes.map(([when, what, color]) => (
              <div key={when} className="border-l-12 pb-5 pl-4" style={{ borderColor: color }}>
                <dt className="text-dusk">{when}</dt>
                <dd className="text-lg">{what}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>

      {sameScent.length > 0 && (
        <section className="mt-20">
          <div className="flex flex-wrap items-baseline justify-between gap-4">
            <h2 className="text-3xl">Also in {scent.name}</h2>
            <Link href="/shop" className="link">See all fragrance</Link>
          </div>
          <div className="mt-6 grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-6 lg:grid-cols-4">
            {sameScent.map((other) => <ProductCard key={other.id} product={other} />)}
          </div>
        </section>
      )}
    </div>
  );
}
