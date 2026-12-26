import { db } from "@/lib/db";
import { changeStock } from "@/lib/orders";
import { scents } from "@/prisma/seed-data";

export const customer = {
  customerName: "Test Person",
  email: "test@example.com",
  phone: "+971 50 000 0000",
  address: "1 Test Street",
  emirate: "Dubai",
};

let count = 0;

export async function createProduct({ priceFils = 10_000, stock = 5, active = true } = {}) {
  const scent = await db.scent.upsert({ where: { slug: scents[0].slug }, create: scents[0], update: {} });
  const n = ++count;
  const product = await db.product.create({
    data: {
      slug: `test-${process.pid}-${Date.now()}-${n}`,
      name: `Test ${n}`,
      type: "CANDLE",
      size: "1 g",
      description: "Made for a test.",
      priceFils,
      active,
      scentId: scent.id,
    },
  });
  if (stock > 0) await db.$transaction((tx) => changeStock(tx, product.id, stock, "Opening stock"));
  return product;
}

export const stockOf = async (id: number) => (await db.product.findUniqueOrThrow({ where: { id } })).stock;

export async function statusOf(id: number) {
  const order = await db.order.findUniqueOrThrow({ where: { id }, include: { events: true } });
  return { status: order.status, events: order.events.map((e) => e.message) };
}
