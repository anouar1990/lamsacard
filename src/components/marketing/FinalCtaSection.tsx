import React from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export function FinalCtaSection() {
  return (
    <section className="bg-surface pb-20 pt-4 sm:pb-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="relative overflow-hidden rounded-[36px] bg-navy px-6 py-16 text-center text-white shadow-[0_30px_70px_-24px_rgba(23,36,59,0.5)] sm:px-12 sm:py-20">
          {/* Subtle warm-orange corner glow */}
          <div
            className="pointer-events-none absolute -bottom-24 -end-24 h-80 w-80 rounded-full bg-[radial-gradient(circle_at_center,rgba(244,122,56,0.32),transparent_65%)]"
            aria-hidden="true"
          />
          <div
            className="pointer-events-none absolute -start-24 -top-24 h-72 w-72 rounded-full bg-[radial-gradient(circle_at_center,rgba(244,122,56,0.18),transparent_65%)]"
            aria-hidden="true"
          />

          <div className="glass-dark relative mx-auto max-w-3xl rounded-[28px] px-6 py-10 sm:px-10 sm:py-12">
            <span className="inline-block rounded-full border border-white/15 bg-white/10 px-4 py-1 text-xs font-semibold text-cream">
              أقل من 5 دقائق باش تطلق بطاقتك
            </span>
            <h2 className="mt-4 text-3xl font-bold leading-snug sm:text-4xl lg:text-[42px]">
              جاهز تخلي زبناءك يرجعو لمحلك مرة مور مرة؟
            </h2>
            <p className="mt-4 text-base text-white/80">
              صايب بطاقة الوفاء ديال محلك دابا، جرّب المعاينة الحية، وخرج QR ديالك بلا
              تعقيدات وبلا التزام طويل.
            </p>

            <div className="mt-9 flex flex-col justify-center gap-3.5 sm:flex-row">
              <Link
                href="/onboarding"
                className="inline-flex min-h-13 items-center justify-center gap-2 rounded-full bg-orange px-8 text-base font-bold text-white shadow-[0_14px_30px_-10px_rgba(244,122,56,0.65)] transition-all hover:-translate-y-0.5 hover:bg-orange-hover"
              >
                <span>صايب بطاقة محلك</span>
                <ArrowLeft className="h-4 w-4" />
              </Link>
              <Link
                href="/contact"
                className="inline-flex min-h-13 items-center justify-center rounded-full border border-white/25 bg-white/10 px-8 text-base font-semibold text-white backdrop-blur-md transition-colors hover:bg-white/20"
              >
                تواصل مع الفريق
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
