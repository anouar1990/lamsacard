"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import {
  LoyaltyCardVisual,
  type LoyaltyProgramType,
} from "@/components/card-preview/LoyaltyCardVisual";
import { INDUSTRIES } from "@/data/industries";

const FEATURED_SLUGS = ["cafes", "barbers", "restaurants", "beauty", "car-wash", "bakeries"];

export function CardExamplesSection() {
  const [filter, setFilter] = useState<"all" | LoyaltyProgramType>("all");

  const featuredIndustries = INDUSTRIES.filter((item) =>
    FEATURED_SLUGS.includes(item.slug)
  );
  const visible =
    filter === "all"
      ? featuredIndustries.slice(0, 3)
      : featuredIndustries.filter((item) => item.sampleCard.type === filter).slice(0, 3);

  return (
    <section className="relative overflow-hidden bg-navy py-20 text-white sm:py-28">
      {/* Subtle warm-orange ambient glow behind center card */}
      <div
        className="pointer-events-none absolute inset-x-0 top-1/2 h-[420px] -translate-y-1/2 bg-[radial-gradient(ellipse_at_center,rgba(244,122,56,0.2),transparent_65%)]"
        aria-hidden="true"
      />

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col items-start justify-between gap-6 md:flex-row md:items-end">
          <div className="max-w-2xl">
            <span className="inline-block rounded-full bg-white/10 px-4 py-1 text-xs font-bold text-cream">
              أمثلة واقعية فتيليفون الزبون
            </span>
            <h2 className="mt-3 text-3xl font-bold text-white sm:text-4xl">
              بطاقات وفاء رقمية كتليق بهوية محلك
            </h2>
            <p className="mt-3 text-base text-white/75">
              كل محل كيدير ألوانو، اللوغو ديالو، والقواعد لي كتناسب زبناؤو. اختار النوع وشوف
              كيفاش كتبان البطاقة.
            </p>
          </div>

          <div
            className="glass-dark inline-flex flex-wrap gap-1 rounded-full p-1.5"
            role="tablist"
            aria-label="تصفية نماذج البطاقات"
          >
            {(
              [
                { id: "all", label: "الكل" },
                { id: "stamps", label: "طوابع" },
                { id: "points", label: "نقاط" },
                { id: "cashback", label: "كاشباك" },
              ] as const
            ).map((item) => (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={filter === item.id}
                onClick={() => setFilter(item.id)}
                className={`min-h-9 cursor-pointer rounded-full px-4 text-xs font-bold transition-colors ${
                  filter === item.id
                    ? "bg-orange text-white shadow-sm"
                    : "text-white/75 hover:text-white"
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>

        {/* Interactive Fanned 3-Card Stage */}
        <div className="mt-14 grid items-center gap-7 lg:grid-cols-3">
          {visible.map((ind, idx) => {
            const fanClass =
              visible.length === 3
                ? idx === 0
                  ? "lg:rotate-2 lg:translate-y-4 hover:lg:rotate-0 hover:lg:-translate-y-2"
                  : idx === 1
                    ? "lg:scale-[1.04] lg:z-10 hover:lg:-translate-y-2"
                    : "lg:-rotate-2 lg:translate-y-4 hover:lg:rotate-0 hover:lg:-translate-y-2"
                : "hover:-translate-y-1.5";

            return (
              <div
                key={ind.slug}
                className={`glass-dark flex flex-col gap-3.5 rounded-[34px] p-3 transition-all duration-300 ease-out ${fanClass}`}
              >
                <LoyaltyCardVisual
                  card={ind.sampleCard}
                  compact
                  className="border-white/20 shadow-[0_24px_55px_-20px_rgba(0,0,0,0.5)]"
                />
                <div className="flex items-center justify-between px-2">
                  <span className="text-xs font-semibold text-white/80">{ind.name}</span>
                  <Link
                    href={`/industries/${ind.slug}`}
                    className="inline-flex items-center gap-1 text-xs font-bold text-orange transition-colors hover:text-cream"
                  >
                    <span>شوف نموذج القطاع</span>
                    <ArrowLeft className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
