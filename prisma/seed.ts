import { db } from "@/lib/db";
import { shippingFor } from "@/lib/money";
import { changeStatus, changeStock, markPaid, placeOrder } from "@/lib/orders";
import { hashPassword } from "@/lib/password";
import { products, sampleOrders, scents } from "./seed-data";

const { ADMIN_EMAIL, ADMIN_PASSWORD } = process.env;

async function seedAdmin() {
  if (!ADMIN_EMAIL || !ADMIN_PASSWORD) throw new Error("Set ADMIN_EMAIL and ADMIN_PASSWORD in .env");
  const email = ADMIN_EMAIL.toLowerCase();
  const passwordHash = await hashPassword(ADMIN_PASSWORD);
  await db.adminUser.upsert({ where: { email }, create: { email, passwordHash }, update: { passwordHash } });
}

async function seedCatalogue() {
  for (const scent of scents) await db.scent.create({ data: scent });
  for (const { scentSlug, stock, ...product } of products) {
    const { id } = await db.product.create({ data: { ...product, scent: { connect: { slug: scentSlug } } } });
    if (stock > 0) await db.$transaction((tx) => changeStock(tx, id, stock, "Opening stock"));
  }
}

// Uses the same functions as the real shop, so stock and history always add up.
async function seedOrders() {
  for (const [index, sample] of sampleOrders.entries()) {
    const found = await db.product.findMany({ where: { slug: { in: sample.items.map(([slug]) => slug) } } });
    const items = sample.items.map(([slug, quantity]) => ({ ...found.find((p) => p.slug === slug)!, quantity }));
    const subtotal = items.reduce((sum, i) => sum + i.priceFils * i.quantity, 0);
    const order = await placeOrder(
      items.map((i) => ({ productId: i.id, quantity: i.quantity })),
      {
        customerName: sample.name,
        email: `sample${index + 1}@example.com`,
        phone: "+971 50 000 0000",
        address: `${index + 1} Sample Street`,
        emirate: sample.emirate,
      },
      subtotal + shippingFor(subtotal),
      "MOCK",
    );
    let from: "PENDING" | (typeof sample.steps)[number] = "PENDING";
    for (const step of sample.steps) {
      if (step === "PAID") await markPaid(order.id, "sample data");
      else await changeStatus(order.id, from, step, "sample data");
      from = step;
    }
  }
}

await seedAdmin();
if ((await db.product.count()) === 0) {
  await seedCatalogue();
  await seedOrders();
  console.log(`Seeded ${products.length} products and ${sampleOrders.length} sample orders.`);
} else {
  console.log("Catalogue already present, only the admin account was updated.");
}
await db.$disconnect();
