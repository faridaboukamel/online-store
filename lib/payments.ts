import Stripe from "stripe";
import { db } from "./db";
import { changeStatus, markPaid } from "./orders";

/** Returns a Stripe client in test mode, or null when the mock checkout should be used. */
export function getStripe(key = process.env.STRIPE_SECRET_KEY): Stripe | null {
  if (!key) return null;
  if (!/^(sk|rk)_test_/.test(key)) {
    throw new Error("This is a demo shop: STRIPE_SECRET_KEY must be a test key (sk_test_...).");
  }
  return new Stripe(key);
}

type OrderForPayment = {
  id: number;
  token: string;
  email: string;
  shippingFils: number;
  lines: { name: string; unitPriceFils: number; quantity: number }[];
};

/** Creates a Stripe-hosted payment page from the saved order, not from the cart. */
export async function startStripePayment(stripe: Stripe, order: OrderForPayment): Promise<string> {
  const line = (name: string, unit_amount: number, quantity: number) => ({
    quantity,
    price_data: { currency: "aed", unit_amount, product_data: { name } },
  });
  const orderUrl = `${process.env.APP_URL ?? "http://localhost:3000"}/orders/${order.token}`;

  const session = await stripe.checkout.sessions.create(
    {
      mode: "payment",
      customer_email: order.email,
      client_reference_id: String(order.id),
      line_items: [
        ...order.lines.map((l) => line(l.name, l.unitPriceFils, l.quantity)),
        ...(order.shippingFils > 0 ? [line("Delivery", order.shippingFils, 1)] : []),
      ],
      // 31 minutes: Stripe's minimum is 30, counted from when it receives the call.
      expires_at: Math.floor(Date.now() / 1000) + 31 * 60,
      success_url: orderUrl,
      cancel_url: orderUrl,
    },
    { idempotencyKey: `order-${order.token}` },
  );
  if (!session.url) throw new Error("Stripe did not return a payment page.");
  await db.order.update({ where: { id: order.id }, data: { stripeSessionId: session.id } });
  return session.url;
}

/**
 * Asks Stripe for the current state of a payment and updates our order to match.
 * Used by the webhook and by the order page, so it must be safe to repeat.
 * Returns the payment page address while the payment is still open.
 */
export async function syncStripePayment(stripe: Stripe, sessionId: string): Promise<string | null> {
  const session = await stripe.checkout.sessions.retrieve(sessionId);
  const order = await db.order.findUnique({ where: { stripeSessionId: session.id } });
  if (!order) return null;

  if (session.payment_status === "paid") {
    if (session.amount_total !== order.totalFils || session.currency !== "aed") {
      throw new Error(`Order ${order.id}: Stripe amount does not match the order total.`);
    }
    await markPaid(order.id, session.id);
  } else if (session.status === "expired") {
    await changeStatus(order.id, "PENDING", "CANCELLED", "Stripe (payment page expired)");
  }
  return session.status === "open" ? session.url : null;
}

/** Closes the payment page first, so an order cannot be paid after it is cancelled. */
export async function cancelUnpaidOrder(
  order: { id: number; stripeSessionId: string | null },
  actor: string,
): Promise<boolean> {
  const stripe = order.stripeSessionId ? getStripe() : null;
  if (stripe && order.stripeSessionId) {
    try {
      await stripe.checkout.sessions.expire(order.stripeSessionId);
    } catch {
      // Already paid or already expired: take the answer from Stripe instead.
      await syncStripePayment(stripe, order.stripeSessionId);
    }
  }
  return changeStatus(order.id, "PENDING", "CANCELLED", actor);
}
