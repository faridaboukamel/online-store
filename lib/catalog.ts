import type { Prisma } from "@/generated/prisma/client";
import type { ProductType } from "@/generated/prisma/enums";
import { db } from "./db";

export const TYPE_LABEL: Record<ProductType, string> = {
  CANDLE: "Candle",
  DIFFUSER: "Reed diffuser",
  SPRAY: "Room spray",
  INCENSE: "Incense",
};

export const SORTS = {
  featured: { label: "Featured", orderBy: [{ id: "asc" }] },
  "price-asc": { label: "Price, low to high", orderBy: [{ priceFils: "asc" }, { id: "asc" }] },
  "price-desc": { label: "Price, high to low", orderBy: [{ priceFils: "desc" }, { id: "asc" }] },
} satisfies Record<string, { label: string; orderBy: Prisma.ProductOrderByWithRelationInput[] }>;

type Params = Record<string, string | string[] | undefined>;

/** Reads filters from the address bar. Unknown values are ignored, not trusted. */
export function parseFilters(params: Params) {
  const one = (key: string) => (typeof params[key] === "string" ? params[key].trim() : "");
  const type = one("type");
  const sort = one("sort");
  return {
    q: one("q").slice(0, 60),
    type: Object.hasOwn(TYPE_LABEL, type) ? (type as ProductType) : undefined,
    scent: one("scent"),
    inStock: one("inStock") === "1",
    sort: (Object.hasOwn(SORTS, sort) ? sort : "featured") as keyof typeof SORTS,
  };
}

export function findProducts(filters: ReturnType<typeof parseFilters>) {
  const { q, type, scent, inStock, sort } = filters;
  return db.product.findMany({
    where: {
      active: true,
      type,
      ...(scent && { scent: { slug: scent } }),
      ...(inStock && { stock: { gt: 0 } }),
      ...(q && {
        OR: [
          { name: { contains: q } },
          ...["topNotes", "heartNotes", "baseNotes", "family"].map((field) => ({
            scent: { [field]: { contains: q } },
          })),
        ],
      }),
    },
    include: { scent: true },
    orderBy: SORTS[sort].orderBy,
  });
}
