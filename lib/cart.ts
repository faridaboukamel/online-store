import { cookies } from "next/headers";
import { z } from "zod";
import { db } from "./db";
import { shippingFor } from "./money";

export const MAX_PER_ITEM = 10;
const CART_COOKIE = "cart";

// The cookie holds ids and quantities only. It is shopper-controlled, so it is
// validated on every read and never carries a price.
const cartSchema = z
  .array(
    z.object({
      productId: z.number().int().positive(),
      quantity: z.number().int().min(1).max(MAX_PER_ITEM),
    }),
  )
  .max(30)
  .refine((items) => new Set(items.map((i) => i.productId)).size === items.length);

export type CartItem = z.infer<typeof cartSchema>[number];

export function parseCart(raw: string | undefined): CartItem[] {
  if (!raw) return [];
  try {
    return cartSchema.parse(JSON.parse(raw));
  } catch {
    return [];
  }
}

export async function readCart(): Promise<CartItem[]> {
  return parseCart((await cookies()).get(CART_COOKIE)?.value);
}

export async function writeCart(items: CartItem[]): Promise<void> {
  (await cookies()).set(CART_COOKIE, JSON.stringify(items), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.APP_URL?.startsWith("https://") ?? false,
    path: "/",
    maxAge: 60 * 60 * 24 * 30,
  });
}

/** Joins the cart with live products, prices and stock. */
export async function loadCart() {
  const items = await readCart();
  const products = await db.product.findMany({
    where: { id: { in: items.map((i) => i.productId) }, active: true },
    include: { scent: true },
  });
  const lines = items.flatMap(({ productId, quantity }) => {
    const product = products.find((p) => p.id === productId);
    return product ? [{ product, quantity, totalFils: product.priceFils * quantity }] : [];
  });
  const subtotalFils = lines.reduce((sum, line) => sum + line.totalFils, 0);
  const shippingFils = shippingFor(subtotalFils);
  return {
    lines,
    count: lines.reduce((sum, line) => sum + line.quantity, 0),
    subtotalFils,
    shippingFils,
    totalFils: subtotalFils + shippingFils,
    hasStockProblem: lines.some((line) => line.quantity > line.product.stock),
  };
}
