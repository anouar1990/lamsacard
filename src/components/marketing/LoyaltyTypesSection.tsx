import React from "react";
import { Award, Check, Coins, ShieldCheck, Stamp } from "lucide-react";

const PROGRAMS = [
  {
    icon: Stamp,
    tag: "الأكثر بساطة",
    title: "نظام الطوابع (Stamps)",
    example: "مثال: 8 قهاوي = القهوة التاسعة فابور",
    description:
      "مثالي للمقاهي، الحلاقة، المخابز، ومحطات غسيل السيارات. الزبون كيفهم القاعدة فثانية وحدة.",
    features: [
      "أيقونات طوابع مخصصة حسب نشاط المحل",
      "مهلة زمنية دنيا بين الطوابع لمنع التكرار",
      "تأكيد بكود PIN ديال الموظف عند كل عملية",
      "سجل كامل للزيارات والهدايا المستبدلة",
    ],
  },
  {
    icon: Award,
    tag: "لرفع قيمة الفاتورة",
    title: "نظام النقاط (Points)",
    example: "مثال: كل 10 دراهم = نقطة · 100 نقطة = هدية",
    description:
      "مناسب للمطاعم، القاعات الرياضية، والمتاجر. كيكافئ الزبناء على حسب شحال كيصرفو فمحلك.",
    features: [
      "قواعد تحويل مرنة (درهم مقابل نقاط)",
      "كتالوج هدايا متعدد ومستويات فضي وذهبي",
      "إعداد مدة صلاحية النقاط لتشجيع العودة",
      "تعديلات يدوية موثقة بسجل تدقيق Audit Log",
    ],
  },
  {
    icon: Coins,
    tag: "بديل ذكي للتخفيض",
    title: "نظام الكاشباك (Cashback)",
    example: "مثال: 5% كاشباك كيتجمع ويتصرف فالزيارة الجاية",
    description:
      "مثالي لصالونات التجميل ومحلات البيع بالتقسيط. كيحافظ على أثمنتك وكيرجع الزبون يصرف رصيدو عندك.",
    features: [
      "نسبة كاشباك قابلة للتخصيص لكل برنامج",
      "تحديد الحد الأدنى للصرف مع دعم الصرف الجزئي",
      "تحقق صارم فالسيرفر يمنع أي رصيد سالب",
      "سياسة انتهاء الصلاحية وتذكير الزبون قبلها",
    ],
  },
];

export function LoyaltyTypesSection() {
  return (
    <section id="programs" className="scroll-mt-20 py-20 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <span className="inline-block rounded-full bg-cream px-3.5 py-1 text-xs font-bold text-orange">
            محرك وفاء حقيقي
          </span>
          <h2 className="mt-3 text-3xl font-bold text-navy sm:text-4xl">
            ثلاثة برامج وفاء مستقلة، محمية 100% فالسيرفر
          </h2>
          <p className="mt-3 text-base text-muted">
            ختار النظام لي كيلائم طبيعة محلك، وكل العمليات والأرصدة كيتحسبو بأمان تام فالسيرفر
            ضد أي تلاعب.
          </p>
        </div>

        <div className="mt-12 grid gap-6 lg:grid-cols-3">
          {PROGRAMS.map((prog) => {
            const Icon = prog.icon;
            return (
              <div
                key={prog.title}
                className="flex flex-col rounded-3xl border border-line bg-surface p-7 shadow-xs"
              >
                <div className="flex items-center justify-between gap-3">
                  <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-navy text-white">
                    <Icon className="h-6 w-6 text-orange" />
                  </span>
                  <span className="rounded-full bg-canvas px-3 py-1 text-xs font-semibold text-muted">
                    {prog.tag}
                  </span>
                </div>

                <h3 className="mt-5 text-xl font-bold text-navy">{prog.title}</h3>
                <p className="mt-2 rounded-xl bg-cream px-3.5 py-2 text-xs font-semibold text-navy">
                  {prog.example}
                </p>
                <p className="mt-3 text-sm leading-relaxed text-muted">
                  {prog.description}
                </p>

                <ul className="mt-5 space-y-2.5 border-t border-line pt-5">
                  {prog.features.map((feat) => (
                    <li key={feat} className="flex items-start gap-2.5 text-sm text-navy/90">
                      <Check className="mt-0.5 h-4 w-4 shrink-0 text-success" />
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>
              </div>
            );
          })}
        </div>

        {/* Security callout */}
        <div className="mt-8 flex flex-col items-start justify-between gap-4 rounded-2xl border border-success/25 bg-success/5 p-5 sm:flex-row sm:items-center">
          <div className="flex items-start gap-3">
            <ShieldCheck className="mt-0.5 h-6 w-6 shrink-0 text-success" />
            <div>
              <p className="text-sm font-bold text-navy">
                حماية ضد الغش وتكرار QR — الحساب كيدوز غير فالسيرفر
              </p>
              <p className="mt-0.5 text-xs text-muted">
                منع العمليات المكررة، قفل بكود PIN لكل موظف، وتقييد المهلة بين الزيارات باش
                تحافظ على هامش ربحك.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
