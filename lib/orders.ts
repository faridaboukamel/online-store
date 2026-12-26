import { randomBytes } from "node:crypto";
import type { OrderStatus, PaymentProvider } from "@/generated/prisma/enums";
import type { CartItem } from "./cart";
import { db, type Tx } from "./db";
import { formatAed, shippingFor } from "./money";
import { NEXT_STATUSES, STATUS_LABEL } from "./order-status";

export type Customer = {
  customerName: string;
  email: string;
  phone: string;
  address: string;
  emirate: string;
};

/** A problem the shopper can fix. The message is safe to show on the page. */
export class CheckoutError extends Error {}

/** How long an unpaid mock order may hold stock. */
export const HOLD_MINUTES = 30;

/**
 * Turns a cart into a PENDING order and reserves the stock, all or nothing.
 *
 * The cart supplies only product ids and quantities. Prices come from the
 * database. `expectedTotalFils` is the total the shopper was shown: it is used
 * only to stop the order if that total is out of date, never to charge.
 */
export async function placeOrder(
  items: CartItem[],
  customer: Customer,
  expectedTotalFils: number,
  provider: PaymentProvider,
) {
  await releaseAbandonedOrders();

  return db.$transaction(async (tx) => {
    const products = await tx.product.findMany({
      where: { id: { in: items.map((item) => item.productId) }, active: true },
    });
    const lines = items.map((item) => {
      const product = products.find((p) => p.id === item.productId);
      if (!product) throw new CheckoutError("An item in your cart is no longer sold. Review your cart.");
      return { product, quantity: item.quantity };
    });
    if (lines.length === 0) throw new CheckoutError("Your cart is empty.");

    const subtotalFils = lines.reduce((sum, l) => sum + l.product.priceFils * l.quantity, 0);
    const shippingFils = shippingFor(subtotalFils);
    const totalFils = subtotalFils + shippingFils;
    if (totalFils !== expectedTotalFils) {
      throw new CheckoutError(
        `The total has changed to ${formatAed(totalFils)}. Check it, then place the order again.`,
      );
    }

    const order = await tx.order.create({
      data: {
        ...customer,
        token: randomBytes(16).toString("base64url"),
        provider,
        subtotalFils,
        shippingFils,
        totalFils,
        lines: {
          create: lines.map(({ product, quantity }) => ({
            productId: product.id,
            name: `${product.name}, ${product.size}`,
            unitPriceFils: product.priceFils,
            quantity,
          })),
        },
        events: { create: { message: "Order placed, stock reserved" } },
      },
      include: { lines: true },
    });

    for (const { product, quantity } of lines) {
      const reserved = await changeStock(tx, product.id, -quantity, "Order placed", order.id);
      if (!reserved) {
        // Throwing rolls back the order and any stock already reserved above.
        throw new CheckoutError(`There is not enough ${product.name} left. Lower the quantity in your cart.`);
      }
    }
    return order;
  });
}

/**
 * The only function that changes Product.stock. The "enough left?" check and the
 * update are one SQL statement, so two shoppers cannot both buy the last item.
 */
export async function changeStock(
  tx: Tx,
  productId: number,
  delta: number,
  reason: string,
  orderId?: number,
): Promise<boolean> {
  const { count } = await tx.product.updateMany({
    where: { id: productId, stock: { gte: -delta } },
    data: { stock: { increment: delta } },
  });
  if (count === 0) return false;
  await tx.stockMovement.create({ data: { productId, delta, reason, orderId } });
  return true;
}

/**
 * Safe to call many times: payment providers repeat webhooks, and the return page
 * can run at the same moment. Only the call that finds the order PENDING does anything.
 */
export async function markPaid(orderId: number, reference: string): Promise<void> {
  await db.$transaction(async (tx) => {
    const { count } = await tx.order.updateMany({
      where: { id: orderId, status: "PENDING" },
      data: { status: "PAID" },
    });
    if (count === 1) {
      await tx.orderEvent.create({ data: { orderId, message: `Payment received (${reference})` } });
      return;
    }
    // Money arrived for an order that was already cancelled: flag it once for a person.
    const order = await tx.order.findUniqueOrThrow({ where: { id: orderId } });
    const message = `Payment received after cancellation, refund needed (${reference})`;
    const flagged = await tx.orderEvent.findFirst({ where: { orderId, message } });
    if (order.status === "CANCELLED" && !flagged) {
      await tx.orderEvent.create({ data: { orderId, message } });
    }
  });
}

/** Moves an order from one status to the next. Returns false if the order has already moved on. */
export async function changeStatus(
  orderId: number,
  from: OrderStatus,
  to: OrderStatus,
  actor: string,
): Promise<boolean> {
  if (!NEXT_STATUSES[from].includes(to)) return false;

  return db.$transaction(async (tx) => {
    const { count } = await tx.order.updateMany({
      where: { id: orderId, status: from },
      data: { status: to },
    });
    if (count === 0) return false;

    let message = `${STATUS_LABEL[to]} by ${actor}`;
    if (to === "CANCELLED") {
      const lines = await tx.orderLine.findMany({ where: { orderId } });
      for (const line of lines) {
        await changeStock(tx, line.productId, line.quantity, "Order cancelled", orderId);
      }
      message += ", stock returned";
      if (from !== "PENDING") message += ", refund needed";
    }
    await tx.orderEvent.create({ data: { orderId, message } });
    return true;
  });
}

/**
 * Frees stock held by mock orders nobody paid for. Stripe orders are left alone:
 * Stripe expires its own payment page and tells us through the webhook.
 */
export async function releaseAbandonedOrders(now = new Date()): Promise<void> {
  const cutoff = new Date(now.getTime() - HOLD_MINUTES * 60_000);
  const abandoned = await db.order.findMany({
    where: { status: "PENDING", provider: "MOCK", createdAt: { lt: cutoff } },
    select: { id: true },
  });
  for (const { id } of abandoned) await changeStatus(id, "PENDING", "CANCELLED", "timeout");
}
