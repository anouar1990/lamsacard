"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, Loader2, LogIn } from "lucide-react";
import { LamsaLogo } from "@/components/brand/LamsaLogo";
import { createClient } from "@/lib/supabase/client";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const supabase = createClient();
      const { error: signInError } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });

      if (signInError) {
        setError("البريد الإلكتروني أو كلمة السر غير صحيحة. تأكد وعاود المحاولة.");
        setLoading(false);
        return;
      }

      router.push("/dashboard");
      router.refresh();
    } catch {
      setError("وقع مشكل غير متوقع أثناء تسجيل الدخول.");
      setLoading(false);
    }
  }

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-canvas px-4 py-12">
      <div className="glass-light w-full max-w-md rounded-[28px] p-7 sm:p-9">
        <div className="flex items-center justify-between">
          <Link href="/">
            <LamsaLogo variant="dark" size="sm" />
          </Link>
          <Link
            href="/"
            className="inline-flex items-center gap-1 text-xs font-semibold text-muted hover:text-navy"
          >
            <ArrowRight className="h-3.5 w-3.5" />
            <span>الرئيسية</span>
          </Link>
        </div>

        <div className="mt-7">
          <h1 className="text-2xl font-bold text-navy">تسجيل الدخول للوحة محلك</h1>
          <p className="mt-1.5 text-sm text-muted">
            دخل لحسابك باش تسيّر برامج الوفاء، تسكاني بطاقات QR، وتابع زبناءك.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          {error ? (
            <div className="rounded-2xl border border-red-200 bg-red-50 p-3.5 text-xs font-semibold text-red-700">
              {error}
            </div>
          ) : null}

          <div>
            <label htmlFor="login-email" className="mb-1.5 block text-xs font-bold text-navy">
              البريد الإلكتروني
            </label>
            <input
              id="login-email"
              type="email"
              required
              dir="ltr"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="owner@mahal.ma"
              className="font-num min-h-11 w-full rounded-xl border border-line bg-surface px-3.5 text-end text-sm text-navy focus:border-orange"
            />
          </div>

          <div>
            <label htmlFor="login-password" className="mb-1.5 block text-xs font-bold text-navy">
              كلمة السر
            </label>
            <input
              id="login-password"
              type="password"
              required
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="min-h-11 w-full rounded-xl border border-line bg-surface px-3.5 text-sm text-navy focus:border-orange"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="inline-flex min-h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-orange px-5 text-sm font-bold text-navy shadow-sm transition-colors hover:bg-orange-hover disabled:opacity-60"
          >
            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <LogIn className="h-4 w-4" />}
            <span>{loading ? "جاري الدخول..." : "دخول للوحة التحكم"}</span>
          </button>
        </form>

        <p className="mt-6 text-center text-xs text-muted">
          مازال ما عندكش حساب؟{" "}
          <Link href="/signup" className="font-bold text-navy underline decoration-orange decoration-2 underline-offset-4 hover:text-success">
            صايب حساب لمحلك دابا
          </Link>
        </p>
      </div>
    </div>
  );
}
