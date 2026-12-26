import type { Metadata } from "next";
import Link from "next/link";
import { LoginForm } from "@/components/admin/LoginForm";
import { Logo } from "@/components/Logo";

export const metadata: Metadata = { title: "Admin sign-in" };

export default function LoginPage() {
  return (
    <main className="grid min-h-dvh place-items-center bg-sky p-4">
      <div className="w-full max-w-sm rounded-sm bg-gypsum p-8">
        <Link href="/"><Logo className="h-12" /></Link>
        <h1 className="mt-6 text-3xl">Admin sign-in</h1>
        <LoginForm />
      </div>
    </main>
  );
}
