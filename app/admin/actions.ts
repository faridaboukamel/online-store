"use server";
// Every action starts with requireAdmin(): server actions are public endpoints.
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { OrderStatus, ProductType } from "@/generated/prisma/enums";
import { checkCredentials, createSession, destroySession, requireAdmin } from "@/lib/auth";
import { db } from "@/lib/db";
import type { FormState } from "@/lib/forms";
import { formatAed, parseAed } from "@/lib/money";
import { changeStatus, changeStock } from "@/lib/orders";
import { cancelUnpaidOrder } from "@/lib/payments";

const id = z.coerce.number().int().positive();

export async function signIn(_: FormState, form: FormData): Promise<FormState> {
  const email = String(form.get("email")).trim().toLowerCase().slice(0, 200);
  const password = String(form.get("password")).slice(0, 200);
  const { user, error } = await checkCredentials(email, password);
  if (!user) return { error, values: { email } };
  await createSession(user.id);
  redirect("/admin");
}

export async function signOut(): Promise<void> {
  await destroySession();
  redirect("/admin/login");
}

const productSchema = z.object({
  name: z.string().trim().min(3, "Enter a name.").max(80, "Use 80 characters or fewer."),
  size: z.string().trim().min(1, "Enter a size, such as 220 g.").max(30, "Use 30 characters or fewer."),
  description: z.string().trim().min(10, "Write at least one sentence.").max(600, "Use 600 characters or fewer."),
  price: z.string().transform((value, ctx) => {
    const fils = parseAed(value);
    if (fils && fils >= 200) return fils;
    ctx.addIssue({ code: "custom", message: "Enter a price of 2 or more, such as 145 or 145.50." });
    return z.NEVER;
  }),
  type: z.enum(ProductType),
  scentId: id,
  active: z.literal("on").optional(),
});

export async function saveProduct(_: FormState, form: FormData): Promise<FormState> {
  await requireAdmin();
  const raw = Object.fromEntries([...form].map(([key, value]) => [key, String(value)]));
  const input = productSchema.safeParse(raw);
  if (!input.success) {
    const fieldErrors = Object.fromEntries(
      Object.entries(z.flattenError(input.error).fieldErrors).map(([field, messages]) => [field, messages?.[0]]),
    );
    return { error: "Check the highlighted fields.", fieldErrors, values: raw };
  }

  const { price, active, ...fields } = input.data;
  const data = { ...fields, priceFils: price, active: active === "on" };

  if (raw.id) {
    // The slug never changes, so links to the product keep working.
    await db.product.update({ where: { id: id.parse(raw.id) }, data });
    revalidatePath("/admin/products/[id]", "page");
    return { ok: `Saved. The price is ${formatAed(price)}.`, values: raw };
  }

  const base = data.name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "product";
  const taken = await db.product.findUnique({ where: { slug: base } });
  const slug = taken ? `${base}-${Date.now().toString(36)}` : base;
  const product = await db.product.create({ data: { ...data, slug } });
  redirect(`/admin/products/${product.id}`);
}

export async function adjustStock(_: FormState, form: FormData): Promise<FormState> {
  const admin = await requireAdmin();
  const input = z
    .object({
      productId: id,
      delta: z.coerce.number().int().min(-10_000).max(10_000).refine((n) => n !== 0),
      reason: z.string().trim().min(3).max(80),
    })
    .safeParse(Object.fromEntries(form));
  if (!input.success) return { error: "Enter a whole number other than 0, and a reason." };

  // A change (+5) is safe while customers are buying. Typing a new total would erase their orders.
  const { productId, delta, reason } = input.data;
  const changed = await db.$transaction((tx) => changeStock(tx, productId, delta, `${reason} (${admin.email})`));
  if (!changed) return { error: "That would take the stock below zero." };
  revalidatePath("/admin/products/[id]", "page");
  return { ok: `Stock changed by ${delta > 0 ? "+" : ""}${delta}.` };
}

export async function updateOrderStatus(_: FormState, form: FormData): Promise<FormState> {
  const admin = await requireAdmin();
  const input = z
    .object({ orderId: id, from: z.enum(OrderStatus), to: z.enum(OrderStatus) })
    .safeParse(Object.fromEntries(form));
  if (!input.success) return { error: "That change is not possible." };

  const { orderId, from, to } = input.data;
  const order = await db.order.findUnique({ where: { id: orderId } });
  if (!order) return { error: "That order does not exist." };
  const changed =
    from === "PENDING" && to === "CANCELLED"
      ? await cancelUnpaidOrder(order, admin.email)
      : await changeStatus(orderId, from, to, admin.email);

  revalidatePath("/admin/orders/[id]", "page");
  return changed ? {} : { error: "The order changed while you were looking at it. This is its current state." };
}
