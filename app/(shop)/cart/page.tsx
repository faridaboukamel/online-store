import type { Metadata } from "next";
import Link from "next/link";
import { ProductArt } from "@/components/ProductArt";
import { SubmitButton } from "@/components/SubmitButton";
import { Totals } from "@/components/Totals";
import { loadCart, MAX_PER_ITEM } from "@/lib/cart";
import { FREE_SHIPPING_FROM_FILS, formatAed } from "@/lib/money";
import { setQuantity } from "../actions";

export const metadata: Metadata = { title: "Cart" };

export default async function CartPage() {
  const cart = await loadCart();
  if (cart.lines.length === 0) {
    return (
      <div className="container-page pt-10">
        <h1 className="text-5xl">Your cart is empty</h1>
        <Link href="/shop" className="btn mt-6">Shop all fragrance</Link>
      </div>
    );
  }
  const untilFree = FREE_SHIPPING_FROM_FILS - cart.subtotalFils;

  return (
    <div className="container-page grid gap-12 pt-10 lg:grid-cols-[2fr_1fr]">
      <div>
        <h1 className="text-5xl">Your cart</h1>
        <ul className="mt-6 border-t border-line">
          {cart.lines.map(({ product, quantity, totalFils }) => (
            <li key={product.id} className="grid grid-cols-[5.5rem_1fr] gap-4 border-b border-line py-5 sm:grid-cols-[7rem_1fr]">
              <ProductArt type={product.type} scent={product.scent} label="" className="aspect-5/6 rounded-sm" />
              <div>
                <div className="flex justify-between gap-4">
                  <h2 className="text-xl"><Link href={`/products/${product.slug}`} className="hover:underline">{product.name}</Link></h2>
                  <p className="font-medium whitespace-nowrap">{formatAed(totalFils)}</p>
                </div>
                <p className="text-dusk">{product.size}, {formatAed(product.priceFils)} each</p>
                <form action={setQuantity} className="mt-3 flex items-center gap-1">
                  <input type="hidden" name="productId" value={product.id} />
                  <SubmitButton name="quantity" value={quantity - 1} className="btn-quiet w-11 px-0" aria-label={`One less ${product.name}`}>−</SubmitButton>
                  <span className="w-10 text-center" aria-label={`Quantity ${quantity}`} role="img">{quantity}</span>
                  <SubmitButton name="quantity" value={quantity + 1} disabled={quantity >= Math.min(product.stock, MAX_PER_ITEM)} className="btn-quiet w-11 px-0 disabled:border-line disabled:bg-transparent disabled:text-dusk" aria-label={`One more ${product.name}`}>+</SubmitButton>
                  <SubmitButton name="quantity" value={0} className="link ml-3 min-h-11 px-2" aria-label={`Remove ${product.name}`}>Remove</SubmitButton>
                </form>
                {quantity > product.stock && (
                  <p className="mt-2 font-medium text-henna">
                    {product.stock === 0 ? "Sold out. Remove it to continue." : `Only ${product.stock} left. Lower the quantity to continue.`}
                  </p>
                )}
              </div>
            </li>
          ))}
        </ul>
      </div>
      <section aria-label="Summary" className="h-fit rounded-sm bg-white p-6 lg:mt-20">
        <Totals {...cart} />
        {untilFree > 0 && <p className="mt-4 text-dusk">Add {formatAed(untilFree)} more for free delivery.</p>}
        {cart.hasStockProblem ? (
          <p className="mt-6 font-medium text-henna">Fix the stock problem above to continue.</p>
        ) : (
          <Link href="/checkout" className="btn mt-6 w-full">Go to checkout</Link>
        )}
      </section>
    </div>
  );
}
