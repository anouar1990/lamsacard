"use client";

import React, { use, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { CheckCircle2, Loader2, ShieldCheck, Smartphone } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { LamsaLogo } from "@/components/brand/LamsaLogo";

interface JoinPayload {
  business: {
    id: string;
    slug: string;
    name: string;
    category: string;
    city: string;
    primary_color: string;
    accent_color: string;
  };
  program: {
    id: string;
    type: "stamps" | "points" | "cashback";
    name: string;
    terms_text: string;
    config: Record<string, number | string>;
  };
  reward: {
    title: string;
  } | null;
}

function normalizeMoroccanPhone(raw: string): string {
  const digits = raw.replace(/[^\d+]/g, "");
  if (digits.startsWith("+212")) return digits;
  if (digits.startsWith("212")) return `+${digits}`;
  if (digits.startsWith("0") && digits.length === 10) return `+212${digits.slice(1)}`;
  return digits;
}

export default function CustomerJoinPage({
  params,
}: {
  params: Promise<{ businessSlug: string }>;
}) {
  const { businessSlug } = use(params);
  const router = useRouter();

  const [info, setInfo] = useState<JoinPayload | null>(null);
  const [loadingInfo, setLoadingInfo] = useState(true);
  const [step, setStep] = useState<"phone" | "otp">("phone");

  const [fullName, setFullName] = useState("");
  const [phoneInput, setPhoneInput] = useState("");
  const [otpCode, setOtpCode] = useState("");
  const [devTestCode, setDevTestCode] = useState<string | null>(null);
  const [termsAccepted, setTermsAccepted] = useState(false);
  const [marketingOptIn, setMarketingOptIn] = useState(false);

  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const supabase = createClient();
    supabase
      .rpc("get_public_business_join_info", { p_slug: businessSlug })
      .then(({ data }) => {
        setInfo((data as JoinPayload | null) ?? null);
        setLoadingInfo(false);
      });
  }, [businessSlug]);

  async function handleRequestOtp(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    const normalized = normalizeMoroccanPhone(phoneInput);
    if (!/^\+212[5-7][0-9]{8}$/.test(normalized)) {
      setError("دخل رقم هاتف مغربي صحيح (مثلاً 0612345678 أو +212612345678).");
      return;
    }

    setBusy(true);
    try {
      const supabase = createClient();
      const { data, error: rpcErr } = await supabase.rpc("request_customer_otp", {
        p_business_slug: businessSlug,
        p_phone_e164: normalized,
      });

      if (rpcErr) {
        setError(rpcErr.message);
        setBusy(false);
        return;
      }

      const res = data as { test_code?: string } | null;
      if (res?.test_code) {
        setDevTestCode(res.test_code);
      }
      setStep("otp");
    } catch {
      setError("تعذر إرسال رمز التحقق حالياً.");
    } finally {
      setBusy(false);
    }
  }

  async function handleVerifyAndJoin(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (!termsAccepted) {
      setError("خاصك توافق على شروط برنامج الوفاء باش تفتح بطاقتك.");
      return;
    }

    setBusy(true);
    try {
      const supabase = createClient();
      const normalized = normalizeMoroccanPhone(phoneInput);
      const { data, error: rpcErr } = await supabase.rpc("verify_customer_otp_and_join", {
        p_business_slug: businessSlug,
        p_phone_e164: normalized,
        p_code: otpCode.trim(),
        p_full_name: fullName.trim(),
        p_loyalty_terms_accepted: termsAccepted,
        p_marketing_opt_in: marketingOptIn,
      });

      if (rpcErr) {
        setError(rpcErr.message);
        setBusy(false);
        return;
      }

      const res = data as { public_token: string } | null;
      if (res?.public_token) {
        router.push(`/card/${res.public_token}`);
      }
    } catch {
      setError("وقع مشكل أثناء التحقق من الرمز.");
      setBusy(false);
    }
  }

  if (loadingInfo) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-canvas text-sm text-muted">
        <Loader2 className="h-5 w-5 animate-spin text-orange" />
      </div>
    );
  }

  if (!info) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-canvas px-4 text-center">
        <LamsaLogo variant="dark" size="md" />
        <h1 className="mt-6 text-xl font-bold text-navy">هاد المحل غير موجود أو غير مفعّل</h1>
        <p className="mt-2 text-sm text-muted">تأكد من رابط QR أو سول الموظف فالمحل.</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-canvas px-4 py-8">
      <div className="mx-auto max-w-md">
        {/* Merchant branded header */}
        <div
          className="rounded-t-[28px] p-6 text-white shadow-sm"
          style={{ backgroundColor: info.business.primary_color || "#17243B" }}
        >
          <p className="text-xs font-semibold text-white/75">بطاقة الوفاء الرقمية</p>
          <h1 className="mt-1 text-2xl font-bold">{info.business.name}</h1>
          <p className="text-xs text-white/75">{info.business.city}</p>
          {info.reward?.title ? (
            <div className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-bold">
              <CheckCircle2 className="h-3.5 w-3.5 text-orange" />
              <span>الهدية: {info.reward.title}</span>
            </div>
          ) : null}
        </div>

        {/* Form body */}
        <div className="rounded-b-[28px] border border-t-0 border-line bg-surface p-6 shadow-sm">
          {error ? (
            <div className="mb-4 rounded-2xl border border-red-200 bg-red-50 p-3 text-xs font-semibold text-red-700">
              {error}
            </div>
          ) : null}

          {step === "phone" ? (
            <form onSubmit={handleRequestOtp} className="space-y-4">
              <div>
                <h2 className="text-lg font-bold text-navy">خد بطاقتك فـ 15 ثانية</h2>
                <p className="mt-1 text-xs text-muted">
                  بلا تطبيق — دخل اسمك ورقم تيليفونك باش توصلك بطاقة الوفاء ديالك.
                </p>
              </div>

              <div>
                <label htmlFor="c-name" className="mb-1.5 block text-xs font-bold text-navy">
                  الاسم الكامل *
                </label>
                <input
                  id="c-name"
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="مثلاً: أمين بنعلي"
                  className="min-h-11 w-full rounded-xl border border-line bg-canvas px-3.5 text-sm text-navy focus:border-orange focus:bg-surface"
                />
              </div>

              <div>
                <label htmlFor="c-phone" className="mb-1.5 block text-xs font-bold text-navy">
                  رقم الهاتف المغربي *
                </label>
                <input
                  id="c-phone"
                  type="tel"
                  required
                  dir="ltr"
                  value={phoneInput}
                  onChange={(e) => setPhoneInput(e.target.value)}
                  placeholder="06 12 34 56 78"
                  className="font-num min-h-11 w-full rounded-xl border border-line bg-canvas px-3.5 text-end text-sm text-navy focus:border-orange focus:bg-surface"
                />
              </div>

              <button
                type="submit"
                disabled={busy}
                className="inline-flex min-h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-orange px-5 text-sm font-bold text-white hover:bg-orange-hover disabled:opacity-60"
              >
                {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Smartphone className="h-4 w-4" />}
                <span>{busy ? "جاري إرسال الرمز..." : "إرسال رمز التحقق OTP"}</span>
              </button>
            </form>
          ) : (
            <form onSubmit={handleVerifyAndJoin} className="space-y-4">
              <div>
                <h2 className="text-lg font-bold text-navy">تأكيد رقم الهاتف</h2>
                <p className="mt-1 text-xs text-muted">
                  دخل الرمز المكون من 6 أرقام لي وصلك لـ{" "}
                  <strong className="font-num text-navy">{normalizeMoroccanPhone(phoneInput)}</strong>
                </p>
              </div>

              {devTestCode ? (
                <div className="rounded-2xl border border-orange/35 bg-cream p-3 text-xs text-navy">
                  <strong>وضع التجربة (قبل ربط مزود SMS):</strong> رمز OTP ديالك هو{" "}
                  <span className="font-num rounded bg-navy px-2 py-0.5 font-bold text-white">
                    {devTestCode}
                  </span>
                </div>
              ) : null}

              <div>
                <label htmlFor="c-otp" className="mb-1.5 block text-xs font-bold text-navy">
                  رمز التحقق (6 أرقام) *
                </label>
                <input
                  id="c-otp"
                  type="text"
                  inputMode="numeric"
                  maxLength={6}
                  required
                  dir="ltr"
                  value={otpCode}
                  onChange={(e) => setOtpCode(e.target.value.replace(/[^0-9]/g, ""))}
                  placeholder="123456"
                  className="font-num min-h-12 w-full rounded-xl border border-line bg-canvas px-4 text-center text-lg font-bold text-navy focus:border-orange focus:bg-surface"
                />
              </div>

              {/* Separate Law 09-08 Consents */}
              <div className="space-y-3 rounded-2xl border border-line bg-canvas p-3.5 text-xs">
                <label className="flex cursor-pointer items-start gap-2.5 text-navy">
                  <input
                    type="checkbox"
                    checked={termsAccepted}
                    onChange={(e) => setTermsAccepted(e.target.checked)}
                    className="mt-0.5 h-4 w-4 accent-orange"
                  />
                  <span>
                    <strong>(إلزامي)</strong> أوافق على شروط برنامج الوفاء ومعالجة رقم هاتفي
                    لتتبع رصيدي وفق القانون المغربي 09-08.
                  </span>
                </label>

                <label className="flex cursor-pointer items-start gap-2.5 text-muted">
                  <input
                    type="checkbox"
                    checked={marketingOptIn}
                    onChange={(e) => setMarketingOptIn(e.target.checked)}
                    className="mt-0.5 h-4 w-4 accent-orange"
                  />
                  <span>
                    <strong>(اختياري ومستقل)</strong> أوافق على استقبال عروض الوفاء وتذكيرات
                    الهدايا عبر WhatsApp (يمكنني إيقافها في أي وقت).
                  </span>
                </label>
              </div>

              <button
                type="submit"
                disabled={busy}
                className="inline-flex min-h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-orange px-5 text-sm font-bold text-white hover:bg-orange-hover disabled:opacity-60"
              >
                {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <ShieldCheck className="h-4 w-4" />}
                <span>{busy ? "جاري تفعيل البطاقة..." : "افتح بطاقتي الرقمية"}</span>
              </button>

              <button
                type="button"
                onClick={() => setStep("phone")}
                className="w-full cursor-pointer py-1 text-center text-xs font-semibold text-muted hover:text-navy"
              >
                تعديل رقم الهاتف
              </button>
            </form>
          )}
        </div>

        <div className="mt-6 flex justify-center">
          <LamsaLogo variant="dark" size="sm" showSubtitle={false} />
        </div>
      </div>
    </div>
  );
}
