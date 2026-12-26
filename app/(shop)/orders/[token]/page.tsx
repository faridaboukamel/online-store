import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { MockPayment } from "@/components/MockPayment";
import { SubmitButton } from "@/components/SubmitButton";
import { Totals } from "@/components/Totals";
import type { OrderStatus } from "@/generated/prisma/enums";
import { db } from "@/lib/db";
import { formatAed } from "@/lib/money";
import { HOLD_MINUTES } from "@/lib/orders";
import { getStripe, syncStripePayment } from "@/lib/payments";
import { cancelOrder } from "../../actions";

export const metadata: Metadata = { title: "Your order" };

const HEADING: Record<OrderStatus, string> = {
  PENDING: "Finish your payment",
  PAID: "Thank you, your order is paid",
  PACKED: "Your order is packed",
  SHIPPED: "Your order is on its way",
  DELIVERED: "Your order was delivered",
  CANCELLED: "This order was cancelled",
};

const findOrder = (token: string) =>
  db.order.findUnique({ where: { token }, include: { lines: true } });

export default async function OrderPage({ params }: PageProps<"/orders/[token]">) {
  const { token } = await params;
  let order = await findOrder(token);
  if (!order) notFound();

  // Shoppers often return from Stripe before its webhook arrives, so ask directly.
  let stripeUrl: string | null = null;
  const stripe = order.status === "PENDING" && order.stripeSessionId ? getStripe() : null;
  if (stripe && order.stripeSessionId) {
    try {
      stripeUrl = await syncStripePayment(stripe, order.stripeSessionId);
      order = (await findOrder(token))!;
    } catch (error) {
      console.error(`Order ${order.id}: could not check Stripe`, error);
    }
  }

  return (
    <div className="container-page grid gap-12 pt-10 lg:grid-cols-[3fr_2fr]">
      <div>
        <p className="text-dusk">Order {order.id}</p>
        <h1 className="mt-1 text-5xl">{HEADING[order.status]}</h1>
        {order.status === "PENDING" && (
          <>
            {order.provider === "MOCK" ? (
              <>
                <p className="mt-4 max-w-prose">
                  Your items are held for {HOLD_MINUTES} minutes. This demo has no card form: choose what the bank should answer.
                </p>
                <MockPayment token={token} amount={formatAed(order.totalFils)} />
              </>
            ) : stripeUrl ? (
              <a href={stripeUrl} className="btn mt-5">Pay on Stripe (test mode)</a>
            ) : (
              <p className="mt-4 max-w-prose">We are waiting for Stripe to confirm the payment. Refresh this page in a moment.</p>
            )}
            {(order.provider === "MOCK" || stripeUrl) && (
              <form action={cancelOrder} className="mt-4">
                <input type="hidden" name="token" value={token} />
                <SubmitButton className="link min-h-11">Cancel and return to cart</SubmitButton>
              </form>
            )}
          </>
        )}
        {order.status === "PAID" && (
          <p className="mt-4 max-w-prose">
            Keep this page&apos;s address to follow the order. This is a demo, so no email is sent and nothing will arrive.
          </p>
        )}
        {order.status !== "PENDING" && <Link href="/shop" className="btn mt-6">Keep shopping</Link>}
      </div>
      <section aria-label="Order details" className="h-fit rounded-sm bg-white p-6">
        <ul className="mb-4 space-y-2 border-b border-line pb-4">
          {order.lines.map((line) => (
            <li key={line.id} className="flex justify-between gap-4">
              <span>{line.quantity} × {line.name}</span>
              <span className="shrink-0">{formatAed(line.unitPriceFils * line.quantity)}</span>
            </li>
          ))}
        </ul>
        <Totals {...order} />
        <p className="mt-6 border-t border-line pt-4">
          Deliver to {order.customerName}, {order.address}, {order.emirate}
        </p>
      </section>
    </div>
  );
}
