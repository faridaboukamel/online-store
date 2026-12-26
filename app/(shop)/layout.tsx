import Link from "next/link";
import { Logo } from "@/components/Logo";
import { loadCart } from "@/lib/cart";

const NAV = [
  ["All", "/shop"],
  ["Candles", "/shop?type=CANDLE"],
  ["Diffusers", "/shop?type=DIFFUSER"],
  ["Sprays", "/shop?type=SPRAY"],
  ["Incense", "/shop?type=INCENSE"],
] as const;

export default async function ShopLayout({ children }: { children: React.ReactNode }) {
  const { count } = await loadCart();
  return (
    <div className="flex min-h-dvh flex-col overflow-x-clip">
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:z-20 focus:m-3 focus:bg-white focus:p-3">
        Skip to content
      </a>
      <aside aria-label="Demo notice" className="bg-saffron px-4 py-2 text-center text-sm font-medium">
        Demo shop. The brand is fictional, nothing is for sale and no money is taken.
      </aside>
      <header className="border-b border-line bg-gypsum">
        <div className="container-page flex flex-wrap items-center justify-between gap-x-8 py-2">
          <Link href="/" className="py-2"><Logo className="h-11" /></Link>
          <Link href="/cart" className="order-2 flex min-h-11 items-center gap-2 font-medium sm:order-3">
            Cart
            <span className="min-w-7 rounded-full bg-shade px-2 py-0.5 text-center text-sm text-white">
              {count}<span className="sr-only"> {count === 1 ? "item" : "items"}</span>
            </span>
          </Link>
          <nav aria-label="Shop" className="order-3 -mx-2 w-full overflow-x-auto sm:order-2 sm:ml-0 sm:mr-auto sm:w-auto">
            <ul className="flex">
              {NAV.map(([label, href]) => (
                <li key={href}>
                  <Link href={href} className="flex min-h-11 items-center px-2 decoration-saffron decoration-2 underline-offset-8 hover:underline sm:px-3">
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </div>
      </header>
      <main id="main" className="flex-1">{children}</main>
      <footer className="mt-24 bg-shade text-white">
        <div className="container-page flex flex-wrap items-end justify-between gap-8 py-12">
          <Logo className="h-14" arabic />
          <p className="max-w-md text-sm text-white/80">
            Malqaf is an invented brand in a portfolio project by Farid Abou Kamel. Products, prices and orders are made up.{" "}
            <Link href="/admin" className="underline underline-offset-4">Admin sign-in</Link>
          </p>
        </div>
      </footer>
    </div>
  );
}
