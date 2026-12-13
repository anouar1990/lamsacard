import React from "react";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import {
  ArrowLeft,
  CheckCircle2,
  MessageSquare,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { INDUSTRIES, getIndustryBySlug } from "@/data/industries";
import { LoyaltyCardVisual } from "@/components/card-preview/LoyaltyCardVisual";
import { FinalCtaSection } from "@/components/marketing/FinalCtaSection";

interface IndustryPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  return INDUSTRIES.map((industry) => ({ slug: industry.slug }));
}

export async function generateMetadata({
  params,
}: IndustryPageProps): Promise<Metadata> {
  const { slug } = await params;
  const industry = getIndustryBySlug(slug);
  if (!industry) {
    return { title: "قطاع غير موجود" };
  }
  return {
    title: `بطاقة الوفاء لـ ${industry.name}`,
    description: industry.heroSubtitle,
  };
}

export default async function IndustryPage({ params }: IndustryPageProps) {
  const { slug } = await params;
  const industry = getIndustryBySlug(slug);

  if (!industry) {
    notFound();
  }

  return (
    <>
      {/* Hero */}
      <section className="bg-surface pb-16 pt-12 sm:pb-20 sm:pt-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-6 flex items-center gap-2 text-xs text-muted">
            <Link href="/" className="hover:text-orange">
              الرئيسية
            </Link>
            <span>/</span>
            <Link href="/#industries" className="hover:text-orange">
              القطاعات
            </Link>
            <span>/</span>
            <span className="font-semibold text-navy">{industry.shortName}</span>
          </div>

          <div className="grid items-center gap-10 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-cream px-3.5 py-1 text-xs font-bold text-orange">
                <Sparkles className="h-3.5 w-3.5" />
                <span>حل مخصص لـ {industry.name}</span>
              </span>
              <h1 className="mt-4 text-3xl font-bold leading-snug text-navy sm:text-5xl">
                {industry.heroTitle}
              </h1>
              <p className="mt-4 text-lg leading-relaxed text-muted">
                {industry.heroSubtitle}
              </p>

              <div className="mt-8 flex flex-col gap-3.5 sm:flex-row">
                <Link
                  href={`/onboarding?category=${industry.slug}`}
                  className="inline-flex min-h-13 items-center justify-center gap-2 rounded-2xl bg-orange px-7 text-base font-bold text-white transition-colors hover:bg-orange-hover"
                >
                  <span>صايب بطاقة لـ {industry.shortName}</span>
                  <ArrowLeft className="h-4 w-4" />
                </Link>
                <Link
                  href="/pricing"
                  className="inline-flex min-h-13 items-center justify-center rounded-2xl border border-line bg-surface px-7 text-base font-semibold text-navy hover:bg-canvas"
                >
                  شوف الباقات والأثمنة
                </Link>
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="rounded-3xl border border-line bg-canvas p-4 sm:p-5">
                <p className="mb-3 text-xs font-semibold text-muted">
                  نموذج بطاقة واقعي لـ {industry.shortName}
                </p>
                <LoyaltyCardVisual card={industry.sampleCard} />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Editorial industry photo banner when available */}
      {industry.heroImage ? (
        <section className="pt-10">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="relative aspect-[16/7] max-h-[380px] w-full overflow-hidden rounded-[28px] border border-line bg-surface shadow-sm">
              <Image
                src={industry.heroImage}
                alt={`نموذج استعمال لمسة كارد في ${industry.name}`}
                fill
                sizes="(max-width: 1280px) 100vw, 1200px"
                className="object-cover"
              />
            </div>
          </div>
        </section>
      ) : null}

      {/* Challenge vs Solution */}
      <section className="py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-6 md:grid-cols-2">
            <div className="rounded-3xl border border-line bg-surface p-7">
              <p className="text-xs font-bold text-orange">التحدي اليومي</p>
              <h2 className="mt-2 text-2xl font-bold text-navy">
                علاش الزبناء ما كيرجعوش بانتظام؟
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-muted">
                {industry.challenge}
              </p>
            </div>
            <div className="rounded-3xl border border-success/30 bg-navy p-7 text-white">
              <p className="text-xs font-bold text-orange">الحل مع لمسة كارد</p>
              <h2 className="mt-2 text-2xl font-bold text-white">
                كيفاش كتبدل بطاقة الوفاء النتيجة؟
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-white/80">
                {industry.solution}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Recommended rules & anti-fraud */}
      <section className="bg-surface py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-6 lg:grid-cols-2">
            <div className="rounded-3xl border border-line bg-canvas p-7">
              <h2 className="text-xl font-bold text-navy">
                القواعد الموصى بها لـ {industry.shortName}
              </h2>
              <ul className="mt-5 space-y-3">
                {industry.recommendedRules.map((rule) => (
                  <li key={rule} className="flex items-start gap-2.5 text-sm text-navy/90">
                    <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-success" />
                    <span>{rule}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-3xl border border-line bg-canvas p-7">
              <div className="flex items-center gap-2">
                <ShieldCheck className="h-5 w-5 text-success" />
                <h2 className="text-xl font-bold text-navy">
                  إعدادات الحماية ومكافحة الغش
                </h2>
              </div>
              <ul className="mt-5 space-y-3">
                {industry.antiFraudDefaults.map((item) => (
                  <li key={item} className="flex items-start gap-2.5 text-sm text-navy/90">
                    <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-orange" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* Tailored automation templates */}
      <section className="py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-cream px-3.5 py-1 text-xs font-bold text-orange">
              <MessageSquare className="h-3.5 w-3.5" />
              <span>أمثلة رسائل الأتمتة بالدارجة</span>
            </span>
            <h2 className="mt-3 text-2xl font-bold text-navy sm:text-3xl">
              رسائل جاهزة كترجّع زبناء {industry.shortName}
            </h2>
          </div>

          <div className="mt-8 grid gap-5 md:grid-cols-3">
            {industry.automations.map((auto) => (
              <div
                key={auto.title}
                className="flex flex-col justify-between rounded-3xl border border-line bg-surface p-6"
              >
                <div>
                  <span className="rounded-full bg-canvas px-3 py-1 text-[11px] font-semibold text-muted">
                    {auto.trigger}
                  </span>
                  <h3 className="mt-3 text-base font-bold text-navy">{auto.title}</h3>
                </div>
                <p className="mt-4 rounded-2xl bg-cream p-4 text-sm leading-relaxed text-navy">
                  &ldquo;{auto.message}&rdquo;
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Industry FAQs */}
      <section className="bg-surface py-16">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <h2 className="text-2xl font-bold text-navy">
            أسئلة شائعة حول {industry.shortName}
          </h2>
          <div className="mt-6 space-y-4">
            {industry.faqs.map((faq) => (
              <div
                key={faq.question}
                className="rounded-2xl border border-line bg-canvas p-5"
              >
                <h3 className="text-base font-bold text-navy">{faq.question}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted">{faq.answer}</p>
              </div>
            ))}
          </div>

          {/* Other industries strip */}
          <div className="mt-12 border-t border-line pt-8">
            <p className="text-xs font-bold text-muted">اكتشف قطاعات أخرى:</p>
            <div className="mt-3 flex flex-wrap gap-2">
              {INDUSTRIES.filter((i) => i.slug !== industry.slug).map((other) => (
                <Link
                  key={other.slug}
                  href={`/industries/${other.slug}`}
                  className="rounded-xl border border-line bg-surface px-3.5 py-2 text-xs font-semibold text-navy transition-colors hover:border-orange hover:text-orange"
                >
                  {other.shortName}
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>

      <FinalCtaSection />
    </>
  );
}
