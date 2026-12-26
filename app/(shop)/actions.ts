"use server";
// Everything here can be called by anyone with any input, so each action
// validates its input and takes prices and stock from the database.
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { MAX_PER_ITEM, readCart, writeCart, type CartItem } from "@/lib/cart";
import { EMIRATES, type FormState } from "@/lib/forms";
import { db } from "@/lib/db";
import { CheckoutError, changeStatus, markPaid, placeOrder } from "@/lib/orders";
import { cancelUnpaidOrder, getStripe, startStripePayment } from "@/lib/payments";

const id = z.coerce.number().int().positive();

export async function addToCart(_: FormState, form: FormData): Promise<FormState> {
  const input = z
    .object({ productId: id, quantity: z.coerce.number().int().min(1).max(MAX_PER_ITEM) })
    .safeParse(Object.fromEntries(form));
  if (!input.success) return { error: "Choose a quantity and try again." };
  const { productId, quantity } = input.data;

  const product = await db.product.findUnique({ where: { id: productId, active: true } });
  if (!product) return { error: "This product is no longer sold." };

  const items = await readCart();
  const inCart = items.find((i) => i.productId === productId)?.quantity ?? 0;
  const wanted = inCart + quantity;
  if (wanted > product.stock) {
    return { error: `Only ${product.stock} in stock${inCart ? `, and ${inCart} already in your cart` : ""}.` };
  }
  if (wanted > MAX_PER_ITEM) return { error: `The limit is ${MAX_PER_ITEM} of each product.` };

  await writeCart([...items.filter((i) => i.productId !== productId), { productId, quantity: wanted }]);
  return { ok: `Added ${quantity} to your cart.` };
}

export async function setQuantity(form: FormData): Promise<void> {
  const input = z
    .object({ productId: id, quantity: z.coerce.number().int().min(0).max(MAX_PER_ITEM) })
    .safeParse(Object.fromEntries(form));
  if (!input.success) return;
  const { productId, quantity } = input.data;
  const items = await readCart();
  await writeCart(
    items.flatMap((item) => (item.productId !== productId ? [item] : quantity > 0 ? [{ productId, quantity }] : [])),
  );
}

const customerSchema = z.object({
  customerName: z.string().trim().min(2, "Enter your name.").max(80, "Use 80 characters or fewer."),
  email: z.string().trim().max(200).pipe(z.email("Enter an email like name@example.com.")),
  phone: z.string().trim().regex(/^\+?[\d ]{7,18}$/, "Enter a phone number using digits and spaces."),
  address: z.string().trim().min(5, "Enter a street and building.").max(200, "Use 200 characters or fewer."),
  emirate: z.enum(EMIRATES, "Choose an emirate."),
});

export async function checkout(_: FormState, form: FormData): Promise<FormState> {
  const raw = Object.fromEntries([...form].map(([key, value]) => [key, String(value)]));
  const input = customerSchema.safeParse(raw);
  if (!input.success) {
    const fieldErrors = Object.fromEntries(
      Object.entries(z.flattenError(input.error).fieldErrors).map(([field, messages]) => [field, messages?.[0]]),
    );
    return { error: "Check the highlighted fields.", fieldErrors, values: raw };
  }

  const stripe = getStripe();
  let order;
  try {
    order = await placeOrder(await readCart(), input.data, Number(raw.expectedTotalFils), stripe ? "STRIPE" : "MOCK");
  } catch (error) {
    if (!(error instanceof CheckoutError)) throw error;
    revalidatePath("/checkout");
    return { error: error.message, values: raw };
  }

  let destination = `/orders/${order.token}`;
  if (stripe) {
    try {
      destination = await startStripePayment(stripe, order);
    } catch (error) {
      console.error(`Order ${order.id}: could not start Stripe payment`, error);
      await changeStatus(order.id, "PENDING", "CANCELLED", "system (payment page failed)");
      return { error: "The payment page could not be opened. Your cart is unchanged, so try again.", values: raw };
    }
  }
  await writeCart([]);
  redirect(destination);
}

async function findPendingOrder(form: FormData) {
  return db.order.findFirst({
    where: { token: String(form.get("token")), status: "PENDING" },
    include: { lines: true },
  });
}

/** The mock payment. Works only for orders created without Stripe. */
export async function payMock(_: FormState, form: FormData): Promise<FormState> {
  const order = await findPendingOrder(form);
  if (order?.provider === "MOCK") {
    if (form.get("result") !== "approve") {
      return { error: "The demo card was declined. Your order is still held, so you can try again." };
    }
    await markPaid(order.id, "mock payment");
  }
  revalidatePath("/orders/[token]", "page");
  return {};
}

/** Cancels an unpaid order, returns its stock and puts the items back in the cart. */
export async function cancelOrder(form: FormData): Promise<void> {
  const order = await findPendingOrder(form);
  if (order && (await cancelUnpaidOrder(order, "customer"))) {
    const items: CartItem[] = order.lines.map(({ productId, quantity }) => ({ productId, quantity }));
    await writeCart(items);
    redirect("/cart");
  }
  revalidatePath("/orders/[token]", "page");
}
