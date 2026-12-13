"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  CheckCircle2,
  Play,
  Plus,
  RotateCcw,
  Sparkles,
  Wallet,
} from "lucide-react";
import {
  LoyaltyCardVisual,
  type LoyaltyCardConfig,
  type LoyaltyProgramType,
} from "@/components/card-preview/LoyaltyCardVisual";

const TRUST_POINTS = [
  "ما محتاجش تطبيق.",
  "التسجيل غير بـ QR.",
  "خدام مع المحلات المغربية.",
  "بلا التزام طويل.",
];

const BASE_CARDS: Record<LoyaltyProgramType, LoyaltyCardConfig> = {
  stamps: {
    id: "hero-stamps",
    businessName: "مقهى دار القهوة",
    city: "الدار البيضاء · أنفا",
    categoryLabel: "مقهى مختص",
    customerName: "أمين بنعلي",
    type: "stamps",
    icon: "coffee",
    primaryColor: "#17243B",
    accentColor: "#F47A38",
    qrValue: "https://lamsacard.ma/c/demo-stamps",
    rewardTitle: "القهوة التاسعة فابور",
    ruleSummary: "8 طوابع = قهوة مجانية",
    stampsTotal: 8,
    stampsFilled: 5,
  },
  points: {
    id: "hero-points",
    businessName: "مطعم مذاق الأطلس",
    city: "الرباط · أكدال",
    categoryLabel: "مطعم عصري",
    customerName: "سلمى العمراني",
    type: "points",
    icon: "utensils",
    primaryColor: "#17243B",
    accentColor: "#F47A38",
    qrValue: "https://lamsacard.ma/c/demo-points",
    rewardTitle: "وجبة مجانية عند 500 نقطة",
    ruleSummary: "كل 10 دراهم = 1 نقطة",
    pointsBalance: 390,
    pointsTarget: 500,
    tierLabel: "المستوى الذهبي",
  },
  cashback: {
    id: "hero-cashback",
    businessName: "دار نور للتجميل",
    city: "مراكش · جليز",
    categoryLabel: "تجميل وعناية",
    customerName: "نادية الفاسي",
    type: "cashback",
    icon: "sparkles",
    primaryColor: "#17243B",
    accentColor: "#249B72",
    qrValue: "https://lamsacard.ma/c/demo-cashback",
    rewardTitle: "رصيد يتصرف فالزيارة الجاية",
    ruleSummary: "5% كاشباك على كل عملية",
    cashbackBalanceMad: 45,
    cashbackPercent: 5,
    minRedeemMad: 20,
  },
};

export function HeroSection() {
  const [activeType, setActiveType] = useState<LoyaltyProgramType>("stamps");
  const [stampsFilled, setStampsFilled] = useState(5);
  const [pointsBalance, setPointsBalance] = useState(390);
  const [cashbackBalance, setCashbackBalance] = useState(45);
  const [pulseFeedback, setPulseFeedback] = useState(false);

  const currentCard: LoyaltyCardConfig =
    activeType === "stamps"
      ? { ...BASE_CARDS.stamps, stampsFilled }
      : activeType === "points"
        ? { ...BASE_CARDS.points, pointsBalance }
        : { ...BASE_CARDS.cashback, cashbackBalanceMad: cashbackBalance };

  function handleSimulateVisit() {
    setPulseFeedback(true);
    setTimeout(() => setPulseFeedback(false), 650);
    if (activeType === "stamps") {
      setStampsFilled((prev) => (prev >= 8 ? 1 : prev + 1));
    } else if (activeType === "points") {
      setPointsBalance((prev) => (prev >= 500 ? 120 : prev + 35));
    } else {
      setCashbackBalance((prev) => (prev >= 120 ? 25 : prev + 12.5));
    }
  }

  function handleReset() {
    setStampsFilled(5);
    setPointsBalance(390);
    setCashbackBalance(45);
  }

  return (
    <section className="relative -mt-16 overflow-hidden bg-gradient-to-b from-cream via-cream/65 to-canvas pb-20 pt-28 sm:pb-28 sm:pt-32">
      {/* Ambient light pools behind glass surfaces */}
      <div
        className="pointer-events-none absolute -top-24 start-1/2 h-[580px] w-[860px] -translate-x-1/2 rounded-full bg-[radial-gradient(circle_at_center,rgba(244,122,56,0.20),transparent_65%)] blur-2xl"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute bottom-0 -start-24 h-[420px] w-[420px] rounded-full bg-[radial-gradient(circle_at_center,rgba(23,36,59,0.11),transparent_68%)] blur-2xl"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute top-24 -end-20 h-[360px] w-[360px] rounded-full bg-[radial-gradient(circle_at_center,rgba(36,155,114,0.10),transparent_68%)] blur-2xl"
        aria-hidden="true"
      />

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid items-center gap-14 lg:grid-cols-12 lg:gap-8">
          {/* Copy Column */}
          <div className="lg:col-span-6">
            <div className="glass-pill inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-xs font-bold text-navy">
              <span className="h-2 w-2 rounded-full bg-orange" aria-hidden="true" />
              <span>منصة الوفاء الرقمي للمحلات المغربية</span>
            </div>

            <h1 className="mt-6 text-4xl font-bold leading-[1.18] text-navy sm:text-5xl lg:text-[56px]">
              خلي زبناءك يرجعو عندك ❤️
            </h1>

            <p className="mt-5 max-w-xl text-lg leading-relaxed text-muted sm:text-xl">
              دير بطاقة الوفاء ديال محلك فتيليفون الزبون، كافئ كل زيارة، وخليه يرجع عندك مرة
              مور مرة. بلا تطبيق وبلا تعقيدات.
            </p>

            {/* Primary & Secondary Pill CTAs */}
            <div className="mt-8 flex flex-col gap-3.5 sm:flex-row sm:items-center">
              <Link
                href="/onboarding"
                className="inline-flex min-h-13 items-center justify-center gap-2 rounded-full bg-orange px-8 text-base font-bold text-white shadow-[0_14px_30px_-10px_rgba(244,122,56,0.65)] transition-all hover:-translate-y-0.5 hover:bg-orange-hover"
              >
                <span>صايب بطاقة محلك</span>
                <ArrowLeft className="h-4 w-4" />
              </Link>
              <Link
                href="#video-explainer"
                className="glass-pill inline-flex min-h-13 items-center justify-center gap-2.5 rounded-full px-6 text-base font-semibold text-navy transition-all hover:-translate-y-0.5 hover:bg-surface/85"
              >
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-orange/15 text-orange">
                  <Play className="h-3.5 w-3.5 fill-current" />
                </span>
                <span>شوف كيفاش كتخدم</span>
              </Link>
            </div>

            <p className="mt-3 text-xs font-semibold text-muted">
              ابتداءً من <strong className="font-num text-navy">99 درهم/شهر</strong> · تجربة{" "}
              <strong className="font-num text-navy">14 يوم</strong> مجانية · بلا بطاقة بنكية وبلا التزام.
            </p>

            {/* Compact Trust Pills */}
            <ul className="mt-6 flex flex-wrap gap-2">
              {TRUST_POINTS.map((point) => (
                <li
                  key={point}
                  className="glass-pill inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[11px] font-semibold text-navy sm:px-3.5 sm:py-2 sm:text-xs"
                >
                  <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-success sm:h-4 sm:w-4" />
                  <span>{point}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* WOW iPhone 16 Pro Hardware Stage + Fanned Passes */}
          <div className="relative lg:col-span-6">
            {/* Segmented Program Switcher Pill */}
            <div className="mb-6 flex justify-center">
              <div
                className="glass-pill inline-flex items-center gap-1 rounded-full p-1.5"
                role="tablist"
                aria-label="اختيار نوع برنامج الوفاء"
              >
                {(
                  [
                    { id: "stamps", label: "الطوابع" },
                    { id: "points", label: "النقاط" },
                    { id: "cashback", label: "الكاشباك" },
                  ] as const
                ).map((tab) => {
                  const selected = activeType === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      role="tab"
                      aria-selected={selected}
                      onClick={() => setActiveType(tab.id)}
                      className={`min-h-9 cursor-pointer rounded-full px-5 text-xs font-bold transition-all sm:text-sm ${
                        selected
                          ? "bg-navy text-white shadow-xs"
                          : "text-muted hover:text-navy"
                      }`}
                    >
                      {tab.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Layered Stage */}
            <div className="relative mx-auto flex max-w-[460px] items-center justify-center py-2">
              {/* Fanned Left Ghost Card (Desktop) */}
              <div
                className="pointer-events-none absolute -start-2 top-16 hidden h-[340px] w-[220px] -rotate-6 rounded-[32px] border border-white/20 bg-[#231F3A] p-5 text-white/80 shadow-xl sm:block"
                aria-hidden="true"
              >
                <span className="inline-block rounded-full bg-orange/25 px-2.5 py-1 text-[10px] font-bold text-cream">
                  كاشباك 5%
                </span>
                <p className="mt-4 text-sm font-bold text-white">دار نور للتجميل</p>
                <p className="mt-1 text-[11px] text-white/60">طنجة · مالاباطا</p>
                <div className="mt-8 rounded-2xl bg-white/10 p-3">
                  <p className="text-[10px] text-white/60">الرصيد المتوفر</p>
                  <p className="font-num mt-1 text-xl font-bold text-white">65.00 MAD</p>
                </div>
              </div>

              {/* Fanned Right Ghost Card (Desktop) */}
              <div
                className="pointer-events-none absolute -end-2 top-20 hidden h-[340px] w-[220px] rotate-6 rounded-[32px] border border-white/20 bg-[#2C221E] p-5 text-white/80 shadow-xl sm:block"
                aria-hidden="true"
              >
                <span className="inline-block rounded-full bg-success/30 px-2.5 py-1 text-[10px] font-bold text-cream">
                  10 طوابع
                </span>
                <p className="mt-4 text-sm font-bold text-white">مخبزة لافيرن</p>
                <p className="mt-1 text-[11px] text-white/60">الرباط · حي الرياض</p>
                <div className="mt-8 grid grid-cols-5 gap-1.5">
                  {Array.from({ length: 10 }).map((_, i) => (
                    <span
                      key={i}
                      className={`h-6 rounded-lg ${
                        i < 7 ? "bg-orange" : "border border-dashed border-white/25"
                      }`}
                    />
                  ))}
                </div>
              </div>

              {/* iPhone 16 Pro Hardware Frame */}
              <div className="relative z-10 w-full max-w-[336px] rounded-[48px] bg-[#141B29] p-2.5 shadow-[0_34px_75px_-20px_rgba(23,36,59,0.5)] ring-1 ring-white/15">
                <div className="overflow-hidden rounded-[38px] bg-canvas">
                  {/* iOS Status Bar + Dynamic Island */}
                  <div className="flex items-center justify-between bg-surface px-5 pb-2 pt-3">
                    <span className="font-num text-[11px] font-bold text-navy">9:41</span>
                    <span
                      className="h-5 w-22 rounded-full bg-[#0B0F17]"
                      aria-hidden="true"
                    />
                    <span className="flex items-center gap-1 text-[10px] font-bold text-navy">
                      <span className="h-2 w-2 rounded-full bg-success" />
                      <span className="font-num">5G</span>
                    </span>
                  </div>

                  {/* Interactive Pass Inside Screen */}
                  <div className="p-2.5">
                    <LoyaltyCardVisual
                      card={currentCard}
                      compact
                      showWalletNote={false}
                      className="border-line/70 shadow-sm"
                    />

                    {/* In-phone live simulator bar */}
                    <div className="mt-2.5 flex items-center justify-between gap-2 rounded-2xl border border-line bg-surface p-2">
                      <button
                        type="button"
                        onClick={handleSimulateVisit}
                        className="inline-flex min-h-10 flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-orange px-3 text-xs font-bold text-white transition-colors hover:bg-orange-hover"
                      >
                        <Plus className="h-4 w-4" />
                        <span>
                          {activeType === "stamps"
                            ? "جرب إضافة طابع"
                            : activeType === "points"
                              ? "جرب إضافة نقاط"
                              : "جرب إضافة كاشباك"}
                        </span>
                      </button>
                      <button
                        type="button"
                        onClick={handleReset}
                        aria-label="إعادة ضبط المعاينة"
                        className="inline-flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-xl border border-line bg-canvas text-muted transition-colors hover:text-navy"
                      >
                        <RotateCcw className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              {/* Floating Micro-Badge 1: Live Stamp Confirmation */}
              <div
                className={`glass-light pointer-events-none absolute -start-3 top-10 z-20 hidden items-center gap-2 rounded-2xl px-3.5 py-2.5 transition-transform duration-300 md:flex ${
                  pulseFeedback ? "scale-110 ring-2 ring-success/40" : "scale-100"
                }`}
              >
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-success/15 text-success">
                  <Sparkles className="h-3.5 w-3.5" />
                </span>
                <div>
                  <p className="text-[11px] font-bold text-navy">+1 زيارة مؤكدة</p>
                  <p className="text-[10px] text-muted">تحديث فوري فالسيرفر</p>
                </div>
              </div>

              {/* Floating Micro-Badge 2: Apple & Google Wallet */}
              <div className="pointer-events-none absolute -end-4 bottom-24 z-20 hidden items-center gap-2 rounded-2xl border border-white/20 bg-navy/85 px-4 py-2.5 text-white shadow-2xl backdrop-blur-xl md:flex">
                <Wallet className="h-4 w-4 text-orange" />
                <span className="font-num text-xs font-bold">Apple &amp; Google Wallet</span>
              </div>

              {/* Floating Micro-Badge 3: Zero App */}
              <div className="glass-pill pointer-events-none absolute -start-2 bottom-8 z-20 hidden items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-bold text-success md:flex">
                <span className="h-2 w-2 rounded-full bg-success" />
                <span>بلا تطبيق · QR فقط</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
