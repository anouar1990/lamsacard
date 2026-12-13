import React from "react";
import Image from "next/image";
import {
  BellRing,
  Cake,
  Gift,
  HeartHandshake,
  RotateCcw,
  Star,
} from "lucide-react";

const AUTOMATIONS = [
  {
    icon: Cake,
    title: "حملة عيد الميلاد",
    trigger: "تلقائي يوم عيد ميلاد الزبون",
    description:
      "بارك للزبون عيد ميلادو وهدي ليه طابع إضافي أو عرض خاص كيشجعو يحتفل عندك.",
  },
  {
    icon: RotateCcw,
    title: "استرجاع الزبناء الغائبين (Win-back)",
    trigger: "بعد 30 يوم بلا زيارة",
    description:
      "النظام كيلتقط الزبناء لي غبرو عليك شهر وكيبعت ليهم رسالة لطيفة بعرض كيرجعهم لمحلك.",
  },
  {
    icon: Gift,
    title: "تذكير بالهدية الجاهزة",
    trigger: "عند اكتمال أو قرب اكتمال الرصيد",
    description:
      "فكّر الزبون باللي هديتو واجدة أو بقات ليه غير زيارة وحدة باش ياخدها.",
  },
  {
    icon: BellRing,
    title: "رسالة الترحيب التلقائية",
    trigger: "مباشرة بعد التسجيل",
    description:
      "ترحيب فوري بالعضو الجديد مع رابط بطاقتو الرقمية وشرح سريع لقواعد الربح.",
  },
  {
    icon: HeartHandshake,
    title: "حملة دعوة الأصدقاء (Referral)",
    trigger: "رمز إحالة خاص بكل زبون",
    description:
      "شجّع زبناءك الوفيّين يجيبو صحابهم لمحلك ومكافأة الطرفين أوتوماتيكياً.",
  },
  {
    icon: Star,
    title: "طلب تقييم Google",
    trigger: "للزبناء الوفيّين فقط",
    description:
      "طلب تقييم على خرائط Google غير من الزبناء لي كيزوروك باستمرار باش تطلع فنتائج البحث.",
  },
];

export function RetentionAutomationSection() {
  return (
    <section className="bg-surface py-20 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid items-center gap-8 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <span className="inline-block rounded-full bg-cream px-3.5 py-1 text-xs font-bold text-orange">
              أتمتة إرجاع الزبناء
            </span>
            <h2 className="mt-3 text-3xl font-bold text-navy sm:text-4xl">
              محرك تسويق خدام ليك 24/7 باش الزبون ما ينساكش
            </h2>
            <p className="mt-3 max-w-2xl text-base leading-relaxed text-muted">
              6 قوالب جاهزة كتتفعل مرة وحدة وكتخدم بوحدها مع احترام تام لموافقة كل زبون.
              ملي كيوصل تذكير لطيف فالوقت المناسب، الزبون كيرجع لمحلك بلا ما تضيع فلوسك
              فإعلانات عشوائية.
            </p>
          </div>
          <div className="lg:col-span-5">
            <div className="relative aspect-[4/3] overflow-hidden rounded-3xl border border-line bg-canvas shadow-sm">
              <Image
                src="/images/customer-retention.jpg"
                alt="زبون مغربي يبتسم أثناء تصفح بطاقة الوفاء على هاتفه في مقهى عصري"
                fill
                sizes="(max-width: 1024px) 100vw, 40vw"
                className="object-cover"
              />
            </div>
          </div>
        </div>

        <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {AUTOMATIONS.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.title}
                className="rounded-3xl border border-line bg-canvas p-6 transition-colors hover:border-orange/40 hover:bg-cream/50"
              >
                <div className="flex items-center justify-between gap-3">
                  <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-surface text-orange shadow-xs">
                    <Icon className="h-5 w-5" />
                  </span>
                  <span className="rounded-full bg-surface px-2.5 py-1 text-[11px] font-semibold text-muted">
                    {item.trigger}
                  </span>
                </div>
                <h3 className="mt-4 text-lg font-bold text-navy">{item.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted">
                  {item.description}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
