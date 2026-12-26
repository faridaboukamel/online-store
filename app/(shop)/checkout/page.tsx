import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { CheckoutForm } from "@/components/CheckoutForm";
import { Totals } from "@/components/Totals";
import { loadCart } from "@/lib/cart";
import { formatAed } from "@/lib/money";
import { getStripe } from "@/lib/payments";

export const metadata: Metadata = { title: "Checkout" };

export default async function CheckoutPage() {
  const cart = await loadCart();
  if (cart.lines.length === 0 || cart.hasStockProblem) redirect("/cart");
  const usesStripe = getStripe() !== null;

  return (
    <div className="container-page grid gap-12 pt-10 lg:grid-cols-[3fr_2fr]">
      <div className="max-w-xl">
        <h1 className="text-5xl">Checkout</h1>
        <p className="mt-3">
          This is a demo, so use made-up details.{" "}
          {usesStripe ? "Payment opens on Stripe in test mode." : "The next page has a pretend payment with no card form."}
        </p>
        <CheckoutForm totalFils={cart.totalFils} buttonText={usesStripe ? "Continue to test payment" : "Continue to demo payment"} />
      </div>
      <section aria-label="Your order" className="h-fit rounded-sm bg-white p-6 max-lg:row-start-1">
        <ul className="mb-4 space-y-2 border-b border-line pb-4">
          {cart.lines.map(({ product, quantity, totalFils }) => (
            <li key={product.id} className="flex justify-between gap-4">
              <span>{quantity} × {product.name}</span>
              <span className="shrink-0">{formatAed(totalFils)}</span>
            </li>
          ))}
        </ul>
        <Totals {...cart} />
      </section>
    </div>
  );
}
