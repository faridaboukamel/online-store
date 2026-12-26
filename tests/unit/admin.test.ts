import { beforeEach, describe, expect, it, vi } from "vitest";
import { adjustStock, saveProduct, updateOrderStatus } from "@/app/admin/actions";
import { checkCredentials, createSession, requireAdmin } from "@/lib/auth";
import { db } from "@/lib/db";
import { hashPassword } from "@/lib/password";
import { createProduct, stockOf } from "./helpers";

// A tiny stand-in for the browser's cookies.
const jar = vi.hoisted(() => new Map<string, string>());
vi.mock("next/headers", () => ({
  cookies: async () => ({
    get: (name: string) => (jar.has(name) ? { value: jar.get(name) } : undefined),
    set: (name: string, value: string) => jar.set(name, value),
  }),
}));
vi.mock("next/cache", () => ({ revalidatePath: () => {} }));

const form = (values: Record<string, string | number>) => {
  const data = new FormData();
  for (const [key, value] of Object.entries(values)) data.set(key, String(value));
  return data;
};

const email = "boss@example.com";
let userId: number;
beforeEach(async () => {
  jar.clear();
  await db.loginAttempt.deleteMany();
  await db.adminUser.deleteMany();
  userId = (await db.adminUser.create({ data: { email, passwordHash: await hashPassword("right") } })).id;
});

describe("signing in", () => {
  it("accepts the right password only", async () => {
    expect((await checkCredentials(email, "wrong")).user).toBeUndefined();
    expect((await checkCredentials("nobody@example.com", "right")).user).toBeUndefined();
    expect((await checkCredentials(email, "right")).user?.email).toBe(email);
  });

  it("locks the email after five wrong tries, even for the right password", async () => {
    for (let i = 0; i < 5; i++) await checkCredentials(email, "wrong");
    expect((await checkCredentials(email, "right")).error).toContain("Too many attempts");
  });

  it("stores only a hash of the session cookie and rejects expired sessions", async () => {
    await createSession(userId);
    const stored = await db.adminSession.findFirstOrThrow({ where: { userId } });
    expect(stored.tokenHash).not.toBe(jar.get("admin_session"));
    expect((await requireAdmin()).email).toBe(email);
    await db.adminSession.updateMany({ data: { expiresAt: new Date(0) } });
    await expect(requireAdmin()).rejects.toThrow("NEXT_REDIRECT");
  });
});

describe("admin actions", () => {
  it("refuse callers who are not signed in", async () => {
    const product = await createProduct();
    await expect(adjustStock({}, form({ productId: product.id, delta: 100, reason: "attack" }))).rejects.toThrow("NEXT_REDIRECT");
    await expect(saveProduct({}, form({ id: product.id, price: 2 }))).rejects.toThrow("NEXT_REDIRECT");
    await expect(updateOrderStatus({}, form({ orderId: 1, from: "PAID", to: "CANCELLED" }))).rejects.toThrow("NEXT_REDIRECT");
    expect(await stockOf(product.id)).toBe(5);
  });

  it("never take stock below zero", async () => {
    await createSession(userId);
    const product = await createProduct({ stock: 2 });
    expect((await adjustStock({}, form({ productId: product.id, delta: -3, reason: "Damaged" }))).error).toContain("below zero");
    expect((await adjustStock({}, form({ productId: product.id, delta: -2, reason: "Damaged" }))).ok).toBeDefined();
    expect(await stockOf(product.id)).toBe(0);
  });

  it("explain which product fields are wrong and keep what was typed", async () => {
    await createSession(userId);
    const result = await saveProduct({}, form({ name: "x", size: "1 g", description: "Long enough text", price: "free", type: "CANDLE", scentId: 1 }));
    expect(Object.keys(result.fieldErrors ?? {}).sort()).toEqual(["name", "price"]);
    expect(result.values?.price).toBe("free");
  });
});
