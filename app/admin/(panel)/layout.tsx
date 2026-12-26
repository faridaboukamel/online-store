import type { Metadata } from "next";
import Link from "next/link";
import { Mark } from "@/components/Logo";
import { requireAdmin } from "@/lib/auth";
import { signOut } from "../actions";

export const metadata: Metadata = { title: { default: "Admin", template: "%s | Malqaf admin" } };

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  await requireAdmin();
  const link = "flex min-h-11 items-center px-2 underline-offset-8 hover:underline sm:px-3";
  return (
    <>
      <header className="bg-shade text-white">
        <div className="container-page flex flex-wrap items-center gap-x-2 py-2">
          <Mark className="mr-2 size-9 rounded-sm bg-sky p-1 text-shade" />
          <nav aria-label="Admin" className="flex">
            <Link href="/admin" className={link}>Overview</Link>
            <Link href="/admin/orders" className={link}>Orders</Link>
            <Link href="/admin/products" className={link}>Products</Link>
          </nav>
          <div className="ml-auto flex">
            <Link href="/" className={link}>View shop</Link>
            <form action={signOut}><button className={link}>Sign out</button></form>
          </div>
        </div>
      </header>
      <main className="container-page py-8">{children}</main>
    </>
  );
}
