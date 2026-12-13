import React from "react";
import Image from "next/image";
import { Palette, QrCode, Repeat } from "lucide-react";

const STEPS = [
  {
    number: "01",
    icon: Palette,
    image: "/images/wow-qr-counter-stand.jpg",
    imageAlt: "حامل QR أنيق على كونطوار مقهى مغربي عصري",
    badge: "أقل من 5 دقائق",
    title: "صايب البطاقة وحط QR فالكونطوار",
    description:
      "دخل اسم محلك، اختار ألوانك واللوغو، وحدد قواعد الطوابع أو النقاط أو الكاشباك. النظام كيخرج ليك QR جاهز للطباعة.",
  },
  {
    number: "02",
    icon: QrCode,
    image: "/images/wow-wallet-hand.jpg",
    imageAlt: "يد تحمل هاتفاً ببطاقة وفاء رقمية بدون تطبيق",
    badge: "بلا تحميل تطبيق",
    title: "الزبون كيسكاني وكيحصل عليها فثواني",
    description:
      "الزبون كيدخل رقم تيليفونو، كيأكد برمز OTP، وكتطلع بطاقتو مباشرة فالمتصفح أو فـ Apple و Google Wallet.",
  },
  {
    number: "03",
    icon: Repeat,
    image: "/images/hero-cafe-scan.jpg",
    imageAlt: "موظف يمسح بطاقة الوفاء الرقمية للزبون في 3 ثواني",
    badge: "+1 زيارة · 3 ثواني",
    title: "كافئو فكل زيارة ورجّعو أوتوماتيكياً",
    description:
      "الموظف كيسكاني البطاقة بكود PIN خاص من كاميرا التيليفون، والسيرفر كيحسب الرصيد وكيفكر الزبون يرجع ليك.",
  },
];

export function HowItWorksSection() {
  return (
    <section
      id="how-it-works"
      className="relative scroll-mt-24 overflow-hidden bg-surface py-20 sm:py-24"
    >
      <div
        className="pointer-events-none absolute start-1/2 top-24 h-[380px] w-[720px] -translate-x-1/2 rounded-full bg-[radial-gradient(circle_at_center,rgba(244,122,56,0.11),transparent_70%)] blur-2xl"
        aria-hidden="true"
      />
      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <span className="inline-block rounded-full border border-orange/25 bg-cream px-4 py-1 text-xs font-bold text-orange">
            ببساطة وسرعة
          </span>
          <h2 className="mt-3 text-3xl font-bold text-navy sm:text-4xl">
            كيفاش كتخدم لمسة كارد فـ 3 خطوات؟
          </h2>
          <p className="mt-3 text-base text-muted">
            مصممة لأصحاب المحلات غير التقنيين: إعداد سريع فالنهار الأول، وتجربة سلسة عند
            لاكيـس بلا جهاز إضافي.
          </p>
        </div>

        <div className="mt-12 grid gap-6 lg:grid-cols-3">
          {STEPS.map((step) => {
            const Icon = step.icon;
            return (
              <div
                key={step.number}
                className="glass-light group flex flex-col overflow-hidden rounded-[28px] transition-all duration-300 hover:-translate-y-1 hover:shadow-xl"
              >
                {/* Visual Top Stage */}
                <div className="relative aspect-[4/3] w-full overflow-hidden bg-cream">
                  <Image
                    src={step.image}
                    alt={step.imageAlt}
                    fill
                    sizes="(max-width: 1024px) 100vw, 33vw"
                    className="object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  <div className="glass-pill absolute start-3.5 top-3.5 inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-bold text-navy">
                    <Icon className="h-3.5 w-3.5 text-orange" />
                    <span>{step.badge}</span>
                  </div>
                </div>

                {/* Copy */}
                <div className="flex flex-1 flex-col p-6">
                  <span className="font-num inline-flex w-fit items-center rounded-full bg-orange/12 px-3 py-1 text-xs font-bold text-orange">
                    {step.number}
                  </span>
                  <h3 className="mt-4 text-xl font-bold text-navy">{step.title}</h3>
                  <p className="mt-2.5 text-sm leading-relaxed text-muted">
                    {step.description}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
