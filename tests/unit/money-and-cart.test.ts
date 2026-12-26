import { describe, expect, it } from "vitest";
import { parseCart } from "@/lib/cart";
import { parseFilters } from "@/lib/catalog";
import { formatAed, parseAed, shippingFor } from "@/lib/money";

describe("money", () => {
  it("formats fils as dirhams", () => {
    expect(formatAed(14_500)).toBe("AED 145");
    expect(formatAed(14_505)).toBe("AED 145.05");
    expect(formatAed(1_234_500)).toBe("AED 12,345");
  });

  it("reads prices without rounding errors", () => {
    expect(parseAed("145")).toBe(14_500);
    expect(parseAed("0.1")).toBe(10);
    expect(parseAed("19.99")).toBe(1_999);
  });

  it.each(["", "-5", "1e3", "12.345", "abc", "1,000"])("rejects %j as a price", (input) => {
    expect(parseAed(input)).toBeNull();
  });

  it("charges delivery below the free limit only", () => {
    expect(shippingFor(24_999)).toBe(2_000);
    expect(shippingFor(25_000)).toBe(0);
    expect(shippingFor(0)).toBe(0);
  });
});

describe("cart cookie", () => {
  it("reads a valid cart", () => {
    expect(parseCart('[{"productId":1,"quantity":2}]')).toEqual([{ productId: 1, quantity: 2 }]);
  });

  it("drops anything extra, such as a price", () => {
    expect(parseCart('[{"productId":1,"quantity":2,"priceFils":1}]')).toEqual([{ productId: 1, quantity: 2 }]);
  });

  it.each([
    ["broken JSON", "{oops"],
    ["a negative quantity", '[{"productId":1,"quantity":-3}]'],
    ["too many", '[{"productId":1,"quantity":999}]'],
    ["part of an item", '[{"productId":1,"quantity":0.5}]'],
    ["the same product twice", '[{"productId":1,"quantity":9},{"productId":1,"quantity":9}]'],
  ])("treats %s as an empty cart", (_, raw) => {
    expect(parseCart(raw)).toEqual([]);
  });
});

describe("filters", () => {
  it("ignores unknown values from the address bar", () => {
    const filters = parseFilters({ type: "constructor", sort: "toString", q: ["a", "b"] });
    expect(filters).toMatchObject({ type: undefined, sort: "featured", q: "" });
  });
});
