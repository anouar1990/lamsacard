"use client";

import React, { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { QRCodeSVG } from "qrcode.react";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  ExternalLink,
  Loader2,
  Lock,
  Sparkles,
} from "lucide-react";
import { LamsaLogo } from "@/components/brand/LamsaLogo";
import {
  LoyaltyCardVisual,
  type LoyaltyProgramType,
} from "@/components/card-preview/LoyaltyCardVisual";
import { INDUSTRIES, getIndustryBySlug } from "@/data/industries";
import { createClient } from "@/lib/supabase/client";

const BRAND_COLORS = [
  { label: "أزرق لمسة", hex: "#17243B" },
  { label: "فحمي أنيق", hex: "#1E293B" },
  { label: "بني قهوة", hex: "#2C221E" },
  { label: "أخضر زمردي", hex: "#134E4A" },
  { label: "بنفسجي داكن", hex: "#231F3A" },
];

function slugify(input: string) {
  const ascii = input
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
  return ascii.length >= 3 ? ascii : `lamsa-${Math.floor(1000 + Math.random() * 9000)}`;
}

function OnboardingWizardInner() {
  const searchParams = useSearchParams();
  const initialCategory = searchParams.get("category") ?? "cafes";
  const initialPlan = searchParams.get("plan") ?? "pro";
  const initialIndustry = getIndustryBySlug(initialCategory) ?? INDUSTRIES[1];

  const [userEmail, setUserEmail] = useState<string | null>(null);
  const [authChecked, setAuthChecked] = useState(false);

  // Business & Card state
  const [categorySlug, setCategorySlug] = useState(initialIndustry.slug);
  const [businessName, setBusinessName] = useState(initialIndustry.sampleCard.businessName);
  const [slug, setSlug] = useState(slugify(initialIndustry.slug + "-ma"));
  const [city, setCity] = useState(initialIndustry.sampleCard.city);
  const [programType, setProgramType] = useState<LoyaltyProgramType>(
    initialIndustry.recommendedType
  );
  const [primaryColor, setPrimaryColor] = useState(initialIndustry.sampleCard.primaryColor);
  const [stampsTotal, setStampsTotal] = useState(initialIndustry.sampleCard.stampsTotal ?? 8);
  const [madPerPoint, setMadPerPoint] = useState(10);
  const [pointsTarget, setPointsTarget] = useState(100);
  const [cashbackPercent, setCashbackPercent] = useState(5);
  const [minRedeemMad, setMinRedeemMad] = useState(20);
  const [rewardTitle, setRewardTitle] = useState(initialIndustry.sampleCard.rewardTitle);
  const [ownerPin, setOwnerPin] = useState("1234");

  // Submission state
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [launchedSlug, setLaunchedSlug] = useState<string | null>(null);

  useEffect(() => {
    const supabase = createClient();
    supabase.auth.getUser().then(({ data }) => {
      setUserEmail(data.user?.email ?? null);
      setAuthChecked(true);
    });
  }, []);

  const selectedIndustry = getIndustryBySlug(categorySlug) ?? INDUSTRIES[1];

  function handleCategoryChange(nextSlug: string) {
    setCategorySlug(nextSlug);
    const next = getIndustryBySlug(nextSlug);
    if (next) {
      setBusinessName(next.sampleCard.businessName);
      setCity(next.sampleCard.city);
      setProgramType(next.recommendedType);
      setRewardTitle(next.sampleCard.rewardTitle);
      setPrimaryColor(next.sampleCard.primaryColor);
      setSlug(slugify(nextSlug + "-shop"));
    }
  }

  async function handleLaunch(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    if (!/^[0-9]{4,6}$/.test(ownerPin)) {
      setError("كود PIN ديال الموظف خاصو يكون من 4 حتى 6 أرقام.");
      return;
    }

    setSubmitting(true);
    try {
      const supabase = createClient();
      const { data: userData } = await supabase.auth.getUser();
      if (!userData.user) {
        setError("خاصك تسجل الدخول أو تنشئ حساب أولاً باش نحفظو بطاقة محلك.");
        setSubmitting(false);
        return;
      }

      const config =
        programType === "stamps"
          ? { stamps_target: stampsTotal, min_stamp_interval_minutes: 15, icon: selectedIndustry.icon }
          : programType === "points"
            ? {
                mad_per_point: madPerPoint,
                points_target: pointsTarget,
                silver_threshold: 300,
                gold_threshold: 1000,
              }
            : {
                cashback_percent: cashbackPercent,
                min_redeem_mad: minRedeemMad,
              };

      const { data, error: rpcError } = await supabase.rpc("create_business_onboarding", {
        p_business_name: businessName.trim(),
        p_slug: slug.trim(),
        p_category: categorySlug,
        p_city: city.trim(),
        p_primary_color: primaryColor,
        p_accent_color: "#F47A38",
        p_program_type: programType,
        p_program_name: `برنامج وفاء ${businessName.trim()}`,
        p_reward_title: rewardTitle.trim(),
        p_program_config: config,
        p_owner_pin: ownerPin.trim(),
        p_plan_code: ["starter", "pro", "business"].includes(initialPlan) ? initialPlan : "pro",
      });

      if (rpcError) {
        setError(rpcError.message);
        setSubmitting(false);
        return;
      }

      const result = data as { slug: string } | null;
      setLaunchedSlug(result?.slug ?? slug);
    } catch {
      setError("وقع مشكل غير متوقع أثناء إطلاق البرنامج.");
    } finally {
      setSubmitting(false);
    }
  }

  const origin =
    typeof window !== "undefined"
      ? window.location.origin
      : process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";

  if (launchedSlug) {
    const joinUrl = `${origin}/c/${launchedSlug}`;
    return (
      <div className="min-h-screen bg-canvas px-4 py-12">
        <div className="glass-light mx-auto max-w-2xl rounded-[32px] p-7 text-center sm:p-10">
          <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-success/15 text-success">
            <CheckCircle2 className="h-8 w-8" />
          </span>
          <h1 className="mt-4 text-3xl font-bold text-navy">
            مبروك! بطاقة {businessName} ولات خدامة دابا
          </h1>
          <p className="mt-2 text-sm text-muted">
            تقدر تطبع هاد رمز QR وتحطو فالكونطوار، والزبناء يقدرو يسجلو فيه دابا مباشرة!
          </p>

          <div className="mx-auto mt-7 flex w-fit flex-col items-center rounded-3xl border border-line bg-surface p-6 shadow-sm">
            <QRCodeSVG value={joinUrl} size={190} fgColor="#17243B" bgColor="#FFFFFF" level="M" />
            <p className="font-num mt-3 text-xs font-semibold text-muted">{joinUrl}</p>
          </div>

          <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
            <Link
              href="/dashboard"
              className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-orange px-7 text-sm font-bold text-white shadow-sm hover:bg-orange-hover"
            >
              <span>افتح لوحة تحكم محلك</span>
              <ArrowLeft className="h-4 w-4" />
            </Link>
            <Link
              href={`/c/${launchedSlug}`}
              className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full border border-line bg-surface px-6 text-sm font-bold text-navy hover:bg-cream"
            >
              <span>جرب صفحة تسجيل الزبون</span>
              <ExternalLink className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-canvas">
      <header className="border-b border-line bg-surface/90 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
          <Link href="/">
            <LamsaLogo variant="dark" size="sm" />
          </Link>
          <div className="flex items-center gap-3">
            {authChecked && userEmail ? (
              <span className="font-num hidden rounded-full bg-canvas px-3 py-1 text-xs font-semibold text-muted sm:inline-block">
                {userEmail}
              </span>
            ) : null}
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 text-xs font-bold text-muted hover:text-navy"
            >
              <ArrowRight className="h-4 w-4" />
              <span>الرئيسية</span>
            </Link>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
        {authChecked && !userEmail ? (
          <div className="mb-6 flex flex-col items-start justify-between gap-3 rounded-2xl border border-orange/35 bg-cream p-4 sm:flex-row sm:items-center">
            <p className="text-xs font-semibold text-navy">
              صايب بطاقتك هنا وشوفها مباشرة — وباش تحفظها وتخرج QR الحقيقي، أنشئ حسابك مجاناً فـ 20 ثانية.
            </p>
            <div className="flex shrink-0 gap-2">
              <Link
                href="/signup"
                className="rounded-full bg-orange px-4 py-2 text-xs font-bold text-white hover:bg-orange-hover"
              >
                إنشاء حساب مجاني
              </Link>
              <Link
                href="/login"
                className="rounded-full border border-line bg-surface px-4 py-2 text-xs font-bold text-navy hover:bg-canvas"
              >
                تسجيل الدخول
              </Link>
            </div>
          </div>
        ) : null}

        <div className="grid items-start gap-8 lg:grid-cols-12">
          {/* Guided Form */}
          <form
            onSubmit={handleLaunch}
            className="glass-light space-y-6 rounded-[28px] p-6 lg:col-span-7"
          >
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-cream px-3 py-1 text-xs font-bold text-orange">
                <Sparkles className="h-3.5 w-3.5" />
                <span>إعداد سريع فأقل من 5 دقائق · تجربة 14 يوم مجانية</span>
              </span>
              <h1 className="mt-3 text-2xl font-bold text-navy">
                صايب وأطلق بطاقة الوفاء ديال محلك
              </h1>
            </div>

            {error ? (
              <div className="rounded-2xl border border-red-200 bg-red-50 p-3.5 text-xs font-semibold text-red-700">
                {error}
              </div>
            ) : null}

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="ob-business" className="mb-1.5 block text-xs font-bold text-navy">
                  1. اسم المحل *
                </label>
                <input
                  id="ob-business"
                  type="text"
                  required
                  value={businessName}
                  onChange={(e) => setBusinessName(e.target.value)}
                  className="min-h-11 w-full rounded-xl border border-line bg-surface px-3.5 text-sm text-navy focus:border-orange"
                />
              </div>

              <div>
                <label htmlFor="ob-city" className="mb-1.5 block text-xs font-bold text-navy">
                  المدينة والحي *
                </label>
                <input
                  id="ob-city"
                  type="text"
                  required
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className="min-h-11 w-full rounded-xl border border-line bg-surface px-3.5 text-sm text-navy focus:border-orange"
                />
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="ob-category" className="mb-1.5 block text-xs font-bold text-navy">
                  قطاع النشاط
                </label>
                <select
                  id="ob-category"
                  value={categorySlug}
                  onChange={(e) => handleCategoryChange(e.target.value)}
                  className="min-h-11 w-full rounded-xl border border-line bg-surface px-3.5 text-sm text-navy focus:border-orange"
                >
                  {INDUSTRIES.map((ind) => (
                    <option key={ind.slug} value={ind.slug}>
                      {ind.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="ob-slug" className="mb-1.5 block text-xs font-bold text-navy">
                  رابط التسجيل (QR Slug)
                </label>
                <input
                  id="ob-slug"
                  type="text"
                  dir="ltr"
                  required
                  value={slug}
                  onChange={(e) => setSlug(e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, ""))}
                  className="font-num min-h-11 w-full rounded-xl border border-line bg-surface px-3.5 text-end text-sm text-navy focus:border-orange"
                />
              </div>
            </div>

            <div>
              <span className="mb-2 block text-xs font-bold text-navy">2. نوع برنامج الوفاء</span>
              <div className="grid grid-cols-3 gap-2">
                {(
                  [
                    { id: "stamps", label: "طوابع" },
                    { id: "points", label: "نقاط" },
                    { id: "cashback", label: "كاشباك" },
                  ] as const
                ).map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setProgramType(t.id)}
                    className={`min-h-11 cursor-pointer rounded-xl border text-sm font-bold transition-colors ${
                      programType === t.id
                        ? "border-navy bg-navy text-white"
                        : "border-line bg-surface text-navy hover:border-navy/40"
                    }`}
                  >
                    {t.label}
                  </button>
                ))}
              </div>
            </div>

            {programType === "stamps" ? (
              <div>
                <label htmlFor="ob-stamps" className="mb-1.5 block text-xs font-bold text-navy">
                  عدد الطوابع للحصول على الهدية:{" "}
                  <span className="font-num text-orange">{stampsTotal}</span>
                </label>
                <input
                  id="ob-stamps"
                  type="range"
                  min={5}
                  max={10}
                  value={stampsTotal}
                  onChange={(e) => setStampsTotal(Number(e.target.value))}
                  className="w-full accent-orange"
                />
              </div>
            ) : null}

            {programType === "points" ? (
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="ob-mpp" className="mb-1.5 block text-xs font-bold text-navy">
                    كل شحال من درهم = 1 نقطة؟
                  </label>
                  <input
                    id="ob-mpp"
                    type="number"
                    min={1}
                    max={500}
                    value={madPerPoint}
                    onChange={(e) => setMadPerPoint(Number(e.target.value))}
                    className="font-num min-h-11 w-full rounded-xl border border-line bg-surface px-3.5 text-sm text-navy"
                  />
                </div>
                <div>
                  <label htmlFor="ob-pt" className="mb-1.5 block text-xs font-bold text-navy">
                    عدد النقاط للهدية
                  </label>
                  <input
                    id="ob-pt"
                    type="number"
                    min={10}
                    max={5000}
                    value={pointsTarget}
                    onChange={(e) => setPointsTarget(Number(e.target.value))}
                    className="font-num min-h-11 w-full rounded-xl border border-line bg-surface px-3.5 text-sm text-navy"
                  />
                </div>
              </div>
            ) : null}

            {programType === "cashback" ? (
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="ob-cb" className="mb-1.5 block text-xs font-bold text-navy">
                    نسبة الكاشباك (%)
                  </label>
                  <input
                    id="ob-cb"
                    type="number"
                    min={1}
                    max={30}
                    value={cashbackPercent}
                    onChange={(e) => setCashbackPercent(Number(e.target.value))}
                    className="font-num min-h-11 w-full rounded-xl border border-line bg-surface px-3.5 text-sm text-navy"
                  />
                </div>
                <div>
                  <label htmlFor="ob-min" className="mb-1.5 block text-xs font-bold text-navy">
                    الحد الأدنى للصرف (درهم)
                  </label>
                  <input
                    id="ob-min"
                    type="number"
                    min={5}
                    max={500}
                    value={minRedeemMad}
                    onChange={(e) => setMinRedeemMad(Number(e.target.value))}
                    className="font-num min-h-11 w-full rounded-xl border border-line bg-surface px-3.5 text-sm text-navy"
                  />
                </div>
              </div>
            ) : null}

            <div>
              <label htmlFor="ob-reward" className="mb-1.5 block text-xs font-bold text-navy">
                3. نص الهدية أو المكافأة *
              </label>
              <input
                id="ob-reward"
                type="text"
                required
                value={rewardTitle}
                onChange={(e) => setRewardTitle(e.target.value)}
                className="min-h-11 w-full rounded-xl border border-line bg-surface px-3.5 text-sm text-navy focus:border-orange"
              />
            </div>

            <div>
              <span className="mb-2 block text-xs font-bold text-navy">4. لون البطاقة</span>
              <div className="flex flex-wrap gap-2">
                {BRAND_COLORS.map((color) => (
                  <button
                    key={color.hex}
                    type="button"
                    onClick={() => setPrimaryColor(color.hex)}
                    className={`flex min-h-10 cursor-pointer items-center gap-2 rounded-full border px-3.5 text-xs font-semibold ${
                      primaryColor === color.hex
                        ? "border-orange bg-cream text-navy"
                        : "border-line bg-surface text-muted"
                    }`}
                  >
                    <span className="h-4 w-4 rounded-full" style={{ backgroundColor: color.hex }} />
                    <span>{color.label}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="rounded-2xl border border-line bg-cream/70 p-4">
              <label
                htmlFor="ob-pin"
                className="mb-1.5 flex items-center gap-1.5 text-xs font-bold text-navy"
              >
                <Lock className="h-3.5 w-3.5 text-orange" />
                <span>5. كود PIN الخاص بك لتأكيد السكان (4 إلى 6 أرقام) *</span>
              </label>
              <input
                id="ob-pin"
                type="password"
                inputMode="numeric"
                pattern="[0-9]{4,6}"
                maxLength={6}
                required
                value={ownerPin}
                onChange={(e) => setOwnerPin(e.target.value.replace(/[^0-9]/g, ""))}
                placeholder="1234"
                className="font-num min-h-11 w-full rounded-xl border border-line bg-surface px-3.5 text-sm text-navy"
              />
              <p className="mt-1 text-[11px] text-muted">
                كيحفظ مشفّراً فالسيرفر وكتستعملو ملي كتزيد طابع أو كتصرف هدية للزبون.
              </p>
            </div>

            <button
              type="submit"
              disabled={submitting || !userEmail}
              className="inline-flex min-h-13 w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-orange px-6 text-sm font-bold text-white shadow-md transition-colors hover:bg-orange-hover disabled:cursor-not-allowed disabled:opacity-55"
            >
              {submitting ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <ArrowLeft className="h-4 w-4" />
              )}
              <span>
                {submitting
                  ? "جاري إطلاق برنامج الوفاء..."
                  : userEmail
                    ? "أطلق برنامج الوفاء وخرج QR"
                    : "أنشئ حسابك أولاً لإطلاق البطاقة"}
              </span>
            </button>
          </form>

          {/* Live Card Preview */}
          <div className="lg:sticky lg:top-8 lg:col-span-5">
            <div className="glass-light rounded-[28px] p-5">
              <p className="mb-3 text-xs font-bold text-muted">معاينة حية لبطاقة محلك</p>
              <LoyaltyCardVisual
                card={{
                  ...selectedIndustry.sampleCard,
                  businessName: businessName || "اسم محلك",
                  city: city || "المغرب",
                  type: programType,
                  primaryColor,
                  rewardTitle: rewardTitle || "هدية مجانية",
                  stampsTotal,
                  stampsFilled: Math.min(4, stampsTotal),
                  pointsTarget,
                  cashbackPercent,
                  minRedeemMad,
                  qrValue: `${origin}/c/${slug || "demo"}`,
                }}
              />
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

export default function OnboardingPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-canvas text-sm text-muted">
          جاري تحميل استوديو البطاقة...
        </div>
      }
    >
      <OnboardingWizardInner />
    </Suspense>
  );
}
