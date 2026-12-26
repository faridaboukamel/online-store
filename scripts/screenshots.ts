// Takes the README pictures from a running shop: `npm start`, then `npm run screenshots`.
import "dotenv/config";
import { mkdirSync } from "node:fs";
import { chromium, type Page } from "@playwright/test";

const BASE = "http://localhost:3000";
mkdirSync("docs/screenshots", { recursive: true });
const shot = (page: Page, name: string) => page.screenshot({ path: `docs/screenshots/${name}.png` });

const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH });
const desktop = await browser.newPage({ viewport: { width: 1280, height: 860 }, reducedMotion: "reduce" });
const phone = await browser.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, reducedMotion: "reduce" });

for (const [page, prefix] of [[desktop, "desktop"], [phone, "phone"]] as const) {
  await page.goto(BASE);
  await shot(page, `${prefix}-home`);
  await page.goto(`${BASE}/shop`);
  await shot(page, `${prefix}-shop`);
  await page.goto(`${BASE}/products/salt-souk-reed-diffuser`);
  await shot(page, `${prefix}-product`);
  await page.getByRole("button", { name: "Add to cart" }).click();
  await page.getByRole("link", { name: "View cart" }).click();
  await page.waitForURL("**/cart");
  await shot(page, `${prefix}-cart`);
  await page.goto(`${BASE}/checkout`);
  await shot(page, `${prefix}-checkout`);

  await page.goto(`${BASE}/admin/login`);
  await page.getByLabel("Email").fill(process.env.ADMIN_EMAIL!);
  await page.getByLabel("Password").fill(process.env.ADMIN_PASSWORD!);
  await page.getByRole("button", { name: "Sign in" }).click();
  await page.waitForURL("**/admin");
  await shot(page, `${prefix}-admin`);
  await page.goto(`${BASE}/admin/orders/1`);
  await shot(page, `${prefix}-admin-order`);
  await page.goto(`${BASE}/admin/products/8`);
  await shot(page, `${prefix}-admin-product`);
}
await browser.close();
