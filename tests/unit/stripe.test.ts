// Stripe's network calls are replaced by a fake. Signature checks use the real library.
import Stripe from "stripe";
import { afterEach, describe, expect, it, vi } from "vitest";
import { POST } from "@/app/api/stripe/webhook/route";
import { db } from "@/lib/db";
import { placeOrder } from "@/lib/orders";
import { cancelUnpaidOrder, getStripe, startStripePayment, syncStripePayment } from "@/lib/payments";
import { createProduct, customer, statusOf, stockOf } from "./helpers";

const SECRET = "whsec_test";

function fakeStripe(session: object) {
  const calls = {
    create: vi.fn(async () => session),
    retrieve: vi.fn(async () => session),
    expire: vi.fn(async () => session),
  };
  return { calls, stripe: { checkout: { sessions: calls } } as unknown as Stripe };
}

async function placeStripeOrder() {
  const product = await createProduct();
  const order = await placeOrder([{ productId: product.id, quantity: 1 }], customer, 12_000, "STRIPE");
  const sessionId = `cs_test_${order.token}`;
  const { stripe, calls } = fakeStripe({ id: sessionId, url: "https://stripe.example/pay" });
  const url = await startStripePayment(stripe, order);
  return { product, order, sessionId, url, calls };
}

afterEach(() => {
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
});

describe("Stripe key", () => {
  it("uses the mock checkout without a key and refuses live keys", () => {
    expect(getStripe("")).toBeNull();
    expect(getStripe("sk_test_abc")).toBeInstanceOf(Stripe);
    expect(() => getStripe("sk_live_abc")).toThrow("test key");
  });
});

describe("Stripe payment", () => {
  it("sends the saved order lines plus delivery, adding up to the order total", async () => {
    const { order, url, calls } = await placeStripeOrder();
    expect(url).toBe("https://stripe.example/pay");
    const [params, options] = calls.create.mock.calls[0] as unknown as [
      { line_items: { quantity: number; price_data: { unit_amount: number } }[] },
      { idempotencyKey: string },
    ];
    const sum = params.line_items.reduce((total, l) => total + l.quantity * l.price_data.unit_amount, 0);
    expect(sum).toBe(order.totalFils);
    expect(options.idempotencyKey).toContain(order.token);
  });

  it("marks the order paid only when amount and currency match", async () => {
    const { order, sessionId } = await placeStripeOrder();
    const paid = { id: sessionId, status: "complete", payment_status: "paid", currency: "aed" };
    await expect(syncStripePayment(fakeStripe({ ...paid, amount_total: 1 }).stripe, sessionId)).rejects.toThrow("does not match");
    expect((await statusOf(order.id)).status).toBe("PENDING");
    await syncStripePayment(fakeStripe({ ...paid, amount_total: 12_000 }).stripe, sessionId);
    expect((await statusOf(order.id)).status).toBe("PAID");
  });

  it("returns stock when the payment page expires", async () => {
    const { product, order, sessionId } = await placeStripeOrder();
    await syncStripePayment(fakeStripe({ id: sessionId, status: "expired", payment_status: "unpaid" }).stripe, sessionId);
    expect((await statusOf(order.id)).status).toBe("CANCELLED");
    expect(await stockOf(product.id)).toBe(5);
  });

  it("does not cancel an order that was paid a moment earlier", async () => {
    const { order, sessionId } = await placeStripeOrder();
    vi.stubEnv("STRIPE_SECRET_KEY", "sk_test_abc");
    const sessions = Object.getPrototypeOf(new Stripe("sk_test_abc").checkout.sessions);
    vi.spyOn(sessions, "expire").mockRejectedValue(new Error("Session is complete"));
    vi.spyOn(sessions, "retrieve").mockResolvedValue({
      id: sessionId, status: "complete", payment_status: "paid", currency: "aed", amount_total: 12_000,
    });
    const saved = await db.order.findUniqueOrThrow({ where: { id: order.id } });
    expect(await cancelUnpaidOrder(saved, "customer")).toBe(false);
    expect((await statusOf(order.id)).status).toBe("PAID");
  });
});

describe("Stripe webhook", () => {
  const send = (payload: string, signature: string) =>
    POST(new Request("http://localhost/api/stripe/webhook", { method: "POST", body: payload, headers: { "stripe-signature": signature } }));

  it("rejects calls that Stripe did not sign", async () => {
    vi.stubEnv("STRIPE_SECRET_KEY", "sk_test_abc");
    vi.stubEnv("STRIPE_WEBHOOK_SECRET", SECRET);
    expect((await send("{}", "t=1,v1=forged")).status).toBe(400);
  });

  it("is switched off when Stripe is not configured", async () => {
    expect((await send("{}", "")).status).toBe(503);
  });

  it("accepts a signed event and cancels the order after a failed payment", async () => {
    vi.stubEnv("STRIPE_SECRET_KEY", "sk_test_abc");
    vi.stubEnv("STRIPE_WEBHOOK_SECRET", SECRET);
    const { product, order, sessionId } = await placeStripeOrder();
    const payload = JSON.stringify({
      id: "evt_1", object: "event", type: "checkout.session.async_payment_failed", data: { object: { id: sessionId } },
    });
    const signature = Stripe.webhooks.generateTestHeaderString({ payload, secret: SECRET });
    expect((await send(payload, signature)).status).toBe(200);
    expect((await statusOf(order.id)).status).toBe("CANCELLED");
    expect(await stockOf(product.id)).toBe(5);
  });
});
