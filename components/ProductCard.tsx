import Link from "next/link";
import type { Product, Scent } from "@/generated/prisma/client";
import { TYPE_LABEL } from "@/lib/catalog";
import { formatAed } from "@/lib/money";
import { ProductArt } from "./ProductArt";
import { StockNote } from "./StockNote";

export function ProductCard({ product }: { product: Product & { scent: Scent } }) {
  return (
    <article className="group relative">
      <div className="aspect-5/6 overflow-hidden rounded-sm">
        <ProductArt type={product.type} scent={product.scent} label="" className="size-full transition-transform duration-300 group-hover:scale-103 motion-reduce:transition-none" />
      </div>
      <div className="mt-3 justify-between gap-x-4 sm:flex">
        <h3 className="text-xl">
          {/* The ::after makes the whole card clickable while keeping one link. */}
          <Link href={`/products/${product.slug}`} className="after:absolute after:inset-0">{product.scent.name}</Link>
        </h3>
        <p className="font-medium">{formatAed(product.priceFils)}</p>
      </div>
      <p className="text-dusk">{TYPE_LABEL[product.type]}, {product.size}</p>
      <StockNote stock={product.stock} />
    </article>
  );
}
