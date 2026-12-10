import type { Metadata } from "next";
import Link from "next/link";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { LoginForm } from "@/components/admin/login-form";
import { ADMIN_COOKIE_NAME, verifyAdminToken } from "@/src/lib/auth/session";

export const metadata: Metadata = {
  title: "Admin sign in",
  robots: { index: false, follow: false },
};

export default async function AdminLoginPage() {
  const cookieStore = await cookies();
  const token = cookieStore.get(ADMIN_COOKIE_NAME)?.value;
  if (token && (await verifyAdminToken(token))) {
    redirect("/admin");
  }

  return (
    <main
      id="main-content"
      className="mx-auto flex min-h-svh w-[min(calc(100%-2.5rem),75rem)] flex-col justify-between py-8 md:w-[min(calc(100%-5rem),75rem)] md:py-12"
    >
      <div>
        <Link
          href="/"
          className="text-muted hover:text-ink inline-flex min-h-11 items-center gap-2 text-sm transition-colors"
        >
          <ArrowLeft aria-hidden="true" size={16} />
          Back to portfolio
        </Link>
      </div>
      <div className="border-line bg-paper my-auto w-full max-w-md rounded-lg border p-6 sm:p-8">
        <p className="eyebrow">Private / Portfolio admin</p>
        <h1 className="mt-4 text-3xl font-normal tracking-[-0.06em] md:text-4xl">
          Sign in to edit.
        </h1>

        <LoginForm />
      </div>
      <div aria-hidden="true" className="h-6" />
    </main>
  );
}
