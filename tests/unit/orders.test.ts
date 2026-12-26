import { describe, expect, it } from "vitest";
import { db } from "@/lib/db";
import { changeStatus, markPaid, placeOrder, releaseAbandonedOrders } from "@/lib/orders";
import { createProduct, customer, statusOf, stockOf } from "./helpers";

describe("placing an order", () => {
  it("uses database prices, adds delivery and reserves stock", async () => {
    const product = await createProduct({ priceFils: 6_500, stock: 5 });
    const order = await placeOrder([{ productId: product.id, quantity: 2 }], customer, 15_000, "MOCK");
    expect(order).toMatchObject({ status: "PENDING", subtotalFils: 13_000, shippingFils: 2_000, totalFils: 15_000 });
    expect(await stockOf(product.id)).toBe(3);
  });

  it("refuses a total that does not match the database", async () => {
    const product = await createProduct({ priceFils: 30_000 });
    await expect(placeOrder([{ productId: product.id, quantity: 1 }], customer, 1, "MOCK")).rejects.toThrow(
      "The total has changed to AED 300",
    );
    expect(await stockOf(product.id)).toBe(5);
  });

  it("reserves nothing when one item is short", async () => {
    const plenty = await createProduct({ stock: 5 });
    const short = await createProduct({ stock: 1 });
    const items = [
      { productId: plenty.id, quantity: 1 },
      { productId: short.id, quantity: 2 },
    ];
    await expect(placeOrder(items, customer, 30_000, "MOCK")).rejects.toThrow("not enough");
    expect(await stockOf(plenty.id)).toBe(5);
    expect(await db.orderLine.count({ where: { productId: plenty.id } })).toBe(0);
  });

  it("refuses hidden products and empty carts", async () => {
    const hidden = await createProduct({ active: false });
    await expect(placeOrder([{ productId: hidden.id, quantity: 1 }], customer, 12_000, "MOCK")).rejects.toThrow("no longer sold");
    await expect(placeOrder([], customer, 0, "MOCK")).rejects.toThrow("empty");
  });

  it("sells the last 3 items once when 10 shoppers order together", async () => {
    const product = await createProduct({ stock: 3 });
    const attempts = await Promise.allSettled(
      Array.from({ length: 10 }, () => placeOrder([{ productId: product.id, quantity: 1 }], customer, 12_000, "MOCK")),
    );
    expect(attempts.filter((a) => a.status === "fulfilled")).toHaveLength(3);
    expect(await stockOf(product.id)).toBe(0);
  });

  it("keeps the old price on an order after the product changes", async () => {
    const product = await createProduct({ priceFils: 10_000 });
    const order = await placeOrder([{ productId: product.id, quantity: 1 }], customer, 12_000, "MOCK");
    await db.product.update({ where: { id: product.id }, data: { priceFils: 99_900 } });
    const line = await db.orderLine.findFirstOrThrow({ where: { orderId: order.id } });
    expect(line.unitPriceFils).toBe(10_000);
  });
});

describe("after an order is placed", () => {
  const place = async (stock = 5) => {
    const product = await createProduct({ stock });
    const order = await placeOrder([{ productId: product.id, quantity: 2 }], customer, 22_000, "MOCK");
    return { product, order };
  };

  it("records a payment once, even when told several times", async () => {
    const { order } = await place();
    await Promise.all([markPaid(order.id, "ref"), markPaid(order.id, "ref"), markPaid(order.id, "ref")]);
    const { status, events } = await statusOf(order.id);
    expect(status).toBe("PAID");
    expect(events.filter((e) => e.startsWith("Payment received"))).toHaveLength(1);
  });

  it("returns stock once when cancelled twice", async () => {
    const { product, order } = await place();
    const results = await Promise.all([
      changeStatus(order.id, "PENDING", "CANCELLED", "a"),
      changeStatus(order.id, "PENDING", "CANCELLED", "b"),
    ]);
    expect(results.filter(Boolean)).toHaveLength(1);
    expect(await stockOf(product.id)).toBe(5);
  });

  it("flags money that arrives after cancellation instead of reviving the order", async () => {
    const { order } = await place();
    await changeStatus(order.id, "PENDING", "CANCELLED", "customer");
    await markPaid(order.id, "late");
    await markPaid(order.id, "late");
    const { status, events } = await statusOf(order.id);
    expect(status).toBe("CANCELLED");
    expect(events.filter((e) => e.includes("refund needed"))).toHaveLength(1);
  });

  it("does not let anyone skip steps or mark an order paid by hand", async () => {
    const { order } = await place();
    expect(await changeStatus(order.id, "PENDING", "PAID", "admin")).toBe(false);
    expect(await changeStatus(order.id, "PENDING", "SHIPPED", "admin")).toBe(false);
    expect(await changeStatus(order.id, "PAID", "PACKED", "admin")).toBe(false);
    expect((await statusOf(order.id)).status).toBe("PENDING");
  });

  it("frees stock from mock orders left unpaid for 30 minutes", async () => {
    const { product, order } = await place();
    await releaseAbandonedOrders(new Date(Date.now() + 29 * 60_000));
    expect((await statusOf(order.id)).status).toBe("PENDING");
    await releaseAbandonedOrders(new Date(Date.now() + 31 * 60_000));
    expect((await statusOf(order.id)).status).toBe("CANCELLED");
    expect(await stockOf(product.id)).toBe(5);
  });
});

it("can explain every stock level from its history", async () => {
  const products = await db.product.findMany({ include: { movements: true } });
  expect(products.length).toBeGreaterThan(0);
  for (const { stock, movements } of products) {
    expect(movements.reduce((sum, m) => sum + m.delta, 0)).toBe(stock);
  }
});
