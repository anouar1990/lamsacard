import React from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowLeft,
  Car,
  Coffee,
  Croissant,
  Dumbbell,
  Scissors,
  ShoppingBag,
  Sparkles,
  UtensilsCrossed,
} from "lucide-react";
import { INDUSTRIES } from "@/data/industries";
import type { CardIconName } from "@/components/card-preview/LoyaltyCardVisual";

const INDUSTRY_ICONS: Record<
  CardIconName,
  React.ComponentType<{ className?: string }>
> = {
  scissors: Scissors,
  coffee: Coffee,
  utensils: UtensilsCrossed,
  sparkles: Sparkles,
  car: Car,
  dumbbell: Dumbbell,
  bag: ShoppingBag,
  croissant: Croissant,
  gift: Sparkles,
};

const TYPE_LABELS = {
  stamps: "موصى به: الطوابع",
  points: "موصى به: النقاط",
  cashback: "موصى به: الكاشباك",
};

const FEATURED_PHOTO_SLUGS = ["cafes", "barbers", "restaurants", "beauty"];

export function IndustriesSection() {
  const featured = FEATURED_PHOTO_SLUGS.map((slug) =>
    INDUSTRIES.find((i) => i.slug === slug)
  ).filter((i): i is NonNullable<typeof i> => Boolean(i));

  const secondary = INDUSTRIES.filter(
    (i) => !FEATURED_PHOTO_SLUGS.includes(i.slug)
  );

  return (
    <section id="industries" className="scroll-mt-24 bg-surface py-20 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <span className="inline-block rounded-full border border-orange/25 bg-cream px-4 py-1 text-xs font-bold text-orange">
            حلول لكل قطاع
          </span>
          <h2 className="mt-3 text-3xl font-bold text-navy sm:text-4xl">
            مصممة للمحلات والأنشطة التجارية فالمغرب
          </h2>
          <p className="mt-3 text-base text-muted">
            ختار قطاع محلك وشوف مثال البطاقة، القواعد الموصى بها، وحملات الرجوع لي كتخدم
            مزيان مع زبناءك.
          </p>
        </div>

        {/* Row 1: 4 Photo-Led Editorial Cards */}
        <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {featured.map((ind) => {
            const Icon = INDUSTRY_ICONS[ind.icon];
            return (
              <Link
                key={ind.slug}
                href={`/industries/${ind.slug}`}
                className="group flex flex-col justify-between overflow-hidden rounded-[28px] border border-line bg-surface shadow-2xs transition-all duration-300 hover:-translate-y-1 hover:border-orange/45 hover:shadow-lg"
              >
                <div>
                  <div className="relative aspect-[4/3] w-full overflow-hidden bg-canvas">
                    {ind.heroImage ? (
                      <Image
                        src={ind.heroImage}
                        alt={`بطاقة الوفاء لـ ${ind.name}`}
                        fill
                        sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                        className="object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                    ) : null}
                    <span className="absolute start-3 top-3 rounded-full bg-surface/92 px-3 py-1 text-[11px] font-bold text-navy shadow-sm backdrop-blur-md">
                      {TYPE_LABELS[ind.recommendedType]}
                    </span>
                  </div>

                  <div className="p-5">
                    <div className="flex items-center gap-2.5">
                      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-cream text-orange transition-colors group-hover:bg-orange group-hover:text-white">
                        <Icon className="h-4 w-4" />
                      </span>
                      <h3 className="text-base font-bold text-navy">{ind.shortName}</h3>
                    </div>
                    <p className="mt-2.5 line-clamp-2 text-xs leading-relaxed text-muted">
                      {ind.sampleCard.ruleSummary}
                    </p>
                  </div>
                </div>

                <span className="inline-flex items-center gap-1.5 px-5 pb-5 text-xs font-bold text-navy transition-colors group-hover:text-orange">
                  <span>اكتشف الحل</span>
                  <ArrowLeft className="h-3.5 w-3.5 transition-transform group-hover:-translate-x-1" />
                </span>
              </Link>
            );
          })}
        </div>

        {/* Row 2: 4 Balanced Compact Bento Industry Cards */}
        <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {secondary.map((ind) => {
            const Icon = INDUSTRY_ICONS[ind.icon];
            return (
              <Link
                key={ind.slug}
                href={`/industries/${ind.slug}`}
                className="group flex flex-col justify-between rounded-[24px] border border-line bg-canvas p-5 transition-all duration-200 hover:-translate-y-0.5 hover:border-orange/40 hover:bg-cream/60 hover:shadow-sm"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-surface text-orange shadow-2xs transition-colors group-hover:bg-orange group-hover:text-white">
                      <Icon className="h-5 w-5" />
                    </span>
                    <span className="rounded-full bg-surface px-2.5 py-1 text-[11px] font-semibold text-success">
                      {TYPE_LABELS[ind.recommendedType]}
                    </span>
                  </div>
                  <h3 className="mt-4 text-base font-bold text-navy">{ind.shortName}</h3>
                  <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-muted">
                    {ind.sampleCard.ruleSummary}
                  </p>
                </div>

                <span className="mt-4 inline-flex items-center gap-1.5 text-xs font-bold text-navy transition-colors group-hover:text-orange">
                  <span>اكتشف الحل</span>
                  <ArrowLeft className="h-3.5 w-3.5 transition-transform group-hover:-translate-x-1" />
                </span>
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}
