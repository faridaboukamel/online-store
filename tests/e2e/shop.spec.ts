import { expect, test } from "@playwright/test";
import { addToCart, expectGoodPage, fillCheckout } from "./helpers";

test("filters and search narrow the product list", async ({ page }) => {
  await page.goto("/shop");
  await expect(page.getByRole("status")).toHaveText("16 products");
  await page.getByLabel("Type").selectOption("CANDLE");
  await expect(page).toHaveURL(/type=CANDLE/);
  await expect(page.getByRole("status")).toHaveText("5 products");
  await page.getByLabel("Scent", { exact: true }).selectOption("majlis");
  await expect(page.getByRole("status")).toHaveText("1 product");

  await page.goto("/shop?type=DIFFUSER");
  await page.getByLabel("In stock").check();
  await expect(page).toHaveURL(/inStock=1/);
  await expect(page.getByText("Sold out")).toHaveCount(0);

  await page.getByRole("searchbox").fill("cardamom");
  await page.getByRole("button", { name: "Search" }).click();
  await expect(page.getByRole("status")).toHaveText("1 product");

  await page.goto("/shop?q=nothing-like-this");
  await page.getByRole("link", { name: "Clear them" }).click();
  await expect(page.getByRole("status")).toHaveText("16 products");
  await expect(page.getByRole("searchbox")).toHaveValue("");

  // Links and the Back button keep the form in step with the address.
  await page.getByRole("navigation", { name: "Shop" }).getByRole("link", { name: "Candles" }).click();
  await expect(page.getByLabel("Type")).toHaveValue("CANDLE");
  await page.goBack();
  await expect(page.getByLabel("Type")).toHaveValue("");
});

test("a shopper can buy, survive a declined card, and see the paid order", async ({ page }) => {
  await addToCart(page, "majlis-candle", 2);
  await page.getByRole("link", { name: "View cart" }).click();
  await page.getByRole("button", { name: "One less Majlis Candle" }).click();
  await expect(page.getByLabel("Quantity 1")).toBeVisible();
  await expect(page.getByText("Add AED 105 more for free delivery.")).toBeVisible();
  await expectGoodPage(page);
  await page.getByRole("link", { name: "Go to checkout" }).click();

  // A mistake is explained and nothing already typed is lost.
  await fillCheckout(page);
  await page.getByLabel("Email").fill("not-an-email");
  await page.getByRole("button", { name: "Continue to demo payment" }).click();
  await expect(page.getByText("Enter an email like name@example.com.")).toBeVisible();
  await expect(page.getByLabel("Full name")).toHaveValue("Browser Test");
  await expect(page.getByLabel("Emirate")).toHaveValue("Sharjah");
  await expectGoodPage(page);
  await page.getByLabel("Email").fill("browser@example.com");
  await page.getByRole("button", { name: "Continue to demo payment" }).click();

  await expect(page.getByRole("heading", { name: "Finish your payment" })).toBeVisible();
  await expectGoodPage(page);
  await page.getByRole("button", { name: "Simulate a declined card" }).click();
  await expect(page.getByText("The demo card was declined.")).toBeVisible();
  await page.getByRole("button", { name: "Pay AED 165 (demo)" }).click();
  await expect(page.getByRole("heading", { name: "Thank you, your order is paid" })).toBeVisible();
  await expect(page.getByText("Deliver to Browser Test, 5 Test Street, Sharjah")).toBeVisible();
});

test("cancelling puts the items back in the cart", async ({ page }) => {
  await addToCart(page, "salt-souk-room-spray", 3);
  await page.goto("/checkout");
  await fillCheckout(page);
  await page.getByRole("button", { name: "Continue to demo payment" }).click();
  await page.getByRole("button", { name: "Cancel and return to cart" }).click();
  await expect(page.getByLabel("Quantity 3")).toBeVisible();
});

test("a tampered total is never charged", async ({ page }) => {
  await addToCart(page, "noon-shade-candle");
  await page.goto("/checkout");
  await fillCheckout(page);
  await page.locator("[name=expectedTotalFils]").evaluate((input: HTMLInputElement) => (input.value = "100"));
  await page.getByRole("button", { name: "Continue to demo payment" }).click();
  await expect(page.getByText("The total has changed to AED 165.")).toBeVisible();
});

test("a sold-out product cannot be added", async ({ page }) => {
  await page.goto("/products/courtyard-rain-reed-diffuser");
  await expect(page.getByRole("button", { name: "Sold out" })).toBeDisabled();
});

test("the whole purchase works with the keyboard alone", async ({ page, isMobile }) => {
  test.skip(isMobile, "phones have no Tab key");
  // Presses Tab until the wanted control has focus, as a keyboard user would.
  const tabTo = async (name: string | RegExp, role: "link" | "button" | "textbox") => {
    const target = page.getByRole(role, { name }).first();
    await expect(target).toBeVisible();
    for (let i = 0; i < 60; i++) {
      if (await target.evaluate((el) => el === document.activeElement)) return;
      await page.keyboard.press("Tab");
    }
    throw new Error(`Could not reach ${name} with Tab`);
  };
  await page.goto("/");
  await page.keyboard.press("Tab");
  await expect(page.getByRole("link", { name: "Skip to content" })).toBeFocused();
  await tabTo("Shop all fragrance", "link");
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/\/shop/);
  await tabTo("Salt Souk", "link");
  await page.keyboard.press("Enter");
  await tabTo("Add to cart", "button");
  await page.keyboard.press("Enter");
  await tabTo("View cart", "link");
  await page.keyboard.press("Enter");
  await tabTo("Go to checkout", "link");
  await page.keyboard.press("Enter");
  for (const [label, value] of [
    ["Full name", "Key Board"],
    ["Email", "keys@example.com"],
    ["Phone", "+971 50 123 4567"],
    ["Street and building", "5 Test Street"],
  ]) {
    await tabTo(label, "textbox");
    await page.keyboard.type(value);
  }
  await page.keyboard.press("Enter");
  await tabTo(/^Pay AED/, "button");
  await page.keyboard.press("Enter");
  await expect(page.getByRole("heading", { name: "Thank you, your order is paid" })).toBeVisible();
});

for (const path of ["/", "/shop", "/products/low-dunes-candle", "/cart", "/admin/login", "/products/missing"]) {
  test(`${path} is accessible and fits the screen`, async ({ page }) => {
    await page.goto(path);
    await expectGoodPage(page);
  });
}
