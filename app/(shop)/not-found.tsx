import Link from "next/link";

export default function NotFound() {
  return (
    <div className="container-page pt-10">
      <h1 className="text-5xl">We can&apos;t find that page</h1>
      <p className="mt-3">The product may no longer be sold, or the address may be mistyped.</p>
      <Link href="/shop" className="btn mt-6">Shop all fragrance</Link>
    </div>
  );
}
