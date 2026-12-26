import { expect, test } from "@playwright/test";
import { addToCart, expectGoodPage, fillCheckout, signIn } from "./helpers";

test("admin pages send strangers to the sign-in page", async ({ page }) => {
  for (const path of ["/admin", "/admin/orders/1", "/admin/products/new"]) {
    await page.goto(path);
    await expect(page).toHaveURL("/admin/login");
  }
});

test("a new product appears in the shop with its stock, changes price, and can be hidden", async ({ page }, info) => {
  const name = `Majlis Travel Candle ${info.project.name}`;
  await signIn(page);
  await page.goto("/admin/products/new");
  await page.getByLabel("Name").fill(name);
  await page.getByLabel("Scent").selectOption({ label: "Majlis" });
  await page.getByLabel("Type").selectOption("CANDLE");
  await page.getByLabel("Size").fill("80 g");
  await page.getByLabel("Price in AED").fill("59.50");
  await page.getByLabel("Description").fill("A small tin for hotel rooms.");
  await page.getByLabel("Show in the shop").check();
  await page.getByRole("button", { name: "Add product" }).click();

  await expect(page.getByRole("heading", { name: "Stock: 0" })).toBeVisible();
  await page.getByLabel("Change by").fill("3");
  await page.getByLabel("Reason").fill("First delivery");
  await page.getByRole("button", { name: "Change stock" }).click();
  await expect(page.getByRole("heading", { name: "Stock: 3" })).toBeVisible();
  await page.getByLabel("Price in AED").fill("62");
  await page.getByRole("button", { name: "Save product" }).click();
  await expect(page.getByText("Saved. The price is AED 62.")).toBeVisible();
  await expect(page.getByLabel("Type")).toHaveValue("CANDLE");
  await expectGoodPage(page);

  await page.getByRole("link", { name: "View in shop" }).click();
  await expect(page.getByRole("heading", { name })).toBeVisible();
  await expect(page.getByText("AED 62", { exact: true })).toBeVisible();
  await expect(page.getByText("Only 3 left")).toBeVisible();
  const shopUrl = page.url();

  // Hiding it removes the page, which also leaves the catalogue as the other tests expect it.
  await page.goto("/admin/products");
  await page.getByRole("link", { name }).click();
  await page.getByLabel("Show in the shop").uncheck();
  await page.getByRole("button", { name: "Save product" }).click();
  await expect(page.getByText("Saved.")).toBeVisible();
  await page.goto(shopUrl);
  await expect(page.getByRole("heading", { name: "We can't find that page" })).toBeVisible();
});

test("a paid order moves from packed to shipped, and the customer sees it", async ({ page }) => {
  await addToCart(page, "majlis-incense");
  await page.goto("/checkout");
  await fillCheckout(page);
  await page.getByRole("button", { name: "Continue to demo payment" }).click();
  await page.getByRole("button", { name: /^Pay AED/ }).click();
  await expect(page.getByRole("heading", { name: "Thank you, your order is paid" })).toBeVisible();
  const customerUrl = page.url();
  const number = (await page.getByText(/^Order \d+$/).textContent())!.replace("Order ", "");

  await signIn(page);
  await expectGoodPage(page);
  await page.getByRole("link", { name: `${number}, Browser Test` }).click();
  await page.getByRole("button", { name: "Mark as packed" }).click();
  await page.getByRole("button", { name: "Mark as shipped" }).click();
  await expect(page.getByText("Shipped by e2e@example.com")).toBeVisible();
  await expectGoodPage(page);

  await page.goto(customerUrl);
  await expect(page.getByRole("heading", { name: "Your order is on its way" })).toBeVisible();
  await page.goto("/admin/orders?status=SHIPPED");
  await expect(page.getByRole("link", { name: `${number}, Browser Test` })).toBeVisible();
  await expectGoodPage(page);

  await page.getByRole("button", { name: "Sign out" }).click();
  await page.goto("/admin/orders");
  await expect(page).toHaveURL("/admin/login");
});
