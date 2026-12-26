import type { Metadata } from "next";
import localFont from "next/font/local";
import "./globals.css";

const kufi = localFont({
  variable: "--font-kufi",
  src: "../assets/fonts/reem-kufi-latin-wght-normal.woff2",
  weight: "400 700",
});
const kufiArabic = localFont({
  variable: "--font-kufi-arabic",
  src: "../assets/fonts/reem-kufi-arabic-wght-normal.woff2",
  weight: "400 700",
});
const body = localFont({
  variable: "--font-body",
  src: "../assets/fonts/instrument-sans-latin-wght-normal.woff2",
  weight: "400 700",
});

export const metadata: Metadata = {
  title: { default: "Malqaf | Home fragrance (demo shop)", template: "%s | Malqaf (demo shop)" },
  description: "A fictional home fragrance shop built as a portfolio project. No real products or payments.",
  robots: { index: false },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${kufi.variable} ${kufiArabic.variable} ${body.variable}`}>
      <body>{children}</body>
    </html>
  );
}
