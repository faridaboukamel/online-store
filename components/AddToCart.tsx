"use client";
import Link from "next/link";
import { useActionState } from "react";
import { addToCart } from "@/app/(shop)/actions";
import { SubmitButton } from "./SubmitButton";

export function AddToCart({ productId, max }: { productId: number; max: number }) {
  const [state, action] = useActionState(addToCart, {});
  if (max === 0) return <button className="btn mt-6 w-full sm:w-auto" disabled>Sold out</button>;
  return (
    <form action={action} className="mt-6">
      <input type="hidden" name="productId" value={productId} />
      <div className="flex gap-3">
        <label>
          <span className="sr-only">Quantity</span>
          <select name="quantity" className="field w-20">
            {Array.from({ length: max }, (_, i) => <option key={i}>{i + 1}</option>)}
          </select>
        </label>
        <SubmitButton className="btn grow sm:grow-0" busyText="Adding">Add to cart</SubmitButton>
      </div>
      <p role="status" className="mt-3 min-h-6">
        {state.error && <span className="font-medium text-henna">{state.error}</span>}
        {state.ok && <>{state.ok} <Link href="/cart" className="link">View cart</Link></>}
      </p>
    </form>
  );
}
