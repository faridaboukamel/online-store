import type Stripe from "stripe";
import { db } from "@/lib/db";
import { changeStatus } from "@/lib/orders";
import { getStripe, syncStripePayment } from "@/lib/payments";

/** Stripe calls this when a payment changes. The signature proves the call is from Stripe. */
export async function POST(request: Request) {
  const stripe = getStripe();
  const secret = process.env.STRIPE_WEBHOOK_SECRET;
  if (!stripe || !secret) return new Response("Stripe is not configured", { status: 503 });

  let event: Stripe.Event;
  try {
    event = await stripe.webhooks.constructEventAsync(
      await request.text(),
      request.headers.get("stripe-signature") ?? "",
      secret,
    );
  } catch {
    return new Response("Invalid signature", { status: 400 });
  }

  switch (event.type) {
    case "checkout.session.completed":
    case "checkout.session.async_payment_succeeded":
    case "checkout.session.expired":
      // An error here returns a 500, and Stripe will try again later.
      await syncStripePayment(stripe, event.data.object.id);
      break;
    case "checkout.session.async_payment_failed": {
      const order = await db.order.findUnique({ where: { stripeSessionId: event.data.object.id } });
      if (order) await changeStatus(order.id, "PENDING", "CANCELLED", "Stripe (payment failed)");
    }
  }
  return new Response("ok");
}
