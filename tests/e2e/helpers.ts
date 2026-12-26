import AxeBuilder from "@axe-core/playwright";
import { expect, type Page } from "@playwright/test";
import { ADMIN } from "../../playwright.config";

/** Automatic accessibility check, plus "nothing sticks out sideways" on any screen size. */
export async function expectGoodPage(page: Page) {
  const { violations } = await new AxeBuilder({ page }).analyze();
  expect(violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).join(", ")}`)).toEqual([]);
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
}

export async function addToCart(page: Page, slug: string, quantity = 1) {
  await page.goto(`/products/${slug}`);
  await page.getByLabel("Quantity").selectOption(String(quantity));
  await page.getByRole("button", { name: "Add to cart" }).click();
  await expect(page.getByText(`Added ${quantity} to your cart.`)).toBeVisible();
}

export async function fillCheckout(page: Page) {
  await page.getByLabel("Full name").fill("Browser Test");
  await page.getByLabel("Email").fill("browser@example.com");
  await page.getByLabel("Phone").fill("+971 50 123 4567");
  await page.getByLabel("Street and building").fill("5 Test Street");
  await page.getByLabel("Emirate").selectOption("Sharjah");
}

export async function signIn(page: Page) {
  await page.goto("/admin/login");
  await page.getByLabel("Email").fill(ADMIN.email);
  await page.getByLabel("Password").fill(ADMIN.password);
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(page.getByRole("heading", { name: "Overview" })).toBeVisible();
}
