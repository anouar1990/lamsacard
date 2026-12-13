"use client";

import React, { useState } from "react";
import Image from "next/image";
import {
  Award,
  BellRing,
  Cake,
  Check,
  Coins,
  Gift,
  HeartHandshake,
  Info,
  Lock,
  MessageSquare,
  RotateCcw,
  Shield,
  ShieldCheck,
  Stamp,
  Star,
} from "lucide-react";

type EngineTab = "stamps" | "points" | "cashback";

const ENGINE_DETAILS: Record<
  EngineTab,
  {
    label: string;
    icon: React.ComponentType<{ className?: string }>;
    example: string;
    description: string;
    bullets: string[];
  }
> = {
  stamps: {
    label: "الطوابع",
    icon: Stamp,
    example: "8 قهاوي = القهوة التاسعة فابور",
    description: "الأبسط والأسرع للمقاهي، الحلاقة، المخابز، ومحطات غسيل السيارات.",
    bullets: [
      "أيقونات طوابع مخصصة ومكافآت قابلة للتعديل",
      "مهلة زمنية دنيا بين الطوابع لمنع التكرار",
      "سجل كامل للزيارات والهدايا المستبدلة",
    ],
  },
  points: {
    label: "النقاط",
    icon: Award,
    example: "كل 10 دراهم = نقطة · مستويات فضي وذهبي",
    description: "مثالي للمطاعم والقاعات الرياضية لرفع متوسط قيمة الفاتورة.",
    bullets: [
      "كتالوج هدايا متعدد وترقية تلقائية للمستوى الذهبي",
      "إعداد مدة صلاحية النقاط لتشجيع العودة",
      "تعديلات يدوية موثقة بسجل تدقيق Audit Log",
    ],
  },
  cashback: {
    label: "الكاشباك",
    icon: Coins,
    example: "5% رصيد كيتجمع ويتصرف فالزيارة الجاية",
    description: "بديل ذكي للتخفيضات المباشرة لصالونات التجميل ومحلات البيع بالتقسيط.",
    bullets: [
      "نسبة كاشباك مرنة مع دعم الصرف الجزئي أو الكلي",
      "تحديد الحد الأدنى للصرف وسياسة انتهاء الصلاحية",
      "تحقق صارم فالسيرفر يمنع أي رصيد سالب",
    ],
  },
};

const AUTOMATIONS = [
  { icon: Cake, title: "عيد الميلاد", sub: "هدية تلقائية" },
  { icon: RotateCcw, title: "استرجاع 30 يوم", sub: "للغائبين" },
  { icon: Gift, title: "تذكير بالهدية", sub: "عند قرب الاكتمال" },
  { icon: BellRing, title: "رسالة الترحيب", sub: "بعد التسجيل" },
  { icon: HeartHandshake, title: "دعوة الأصدقاء", sub: "رمز إحالة" },
  { icon: Star, title: "تقييم Google", sub: "للوفيّين فقط" },
];

export function BentoFeaturesSection() {
  const [engine, setEngine] = useState<EngineTab>("stamps");
  const activeEngine = ENGINE_DETAILS[engine];
  const ActiveIcon = activeEngine.icon;

  return (
    <section
      id="programs"
      className="relative scroll-mt-24 overflow-hidden bg-canvas py-20 sm:py-28"
    >
      {/* Ambient soft orbs behind glass Bento tiles */}
      <div
        className="pointer-events-none absolute -end-20 top-20 h-[440px] w-[440px] rounded-full bg-[radial-gradient(circle_at_center,rgba(244,122,56,0.16),transparent_68%)] blur-2xl"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute -start-20 bottom-20 h-[460px] w-[460px] rounded-full bg-[radial-gradient(circle_at_center,rgba(23,36,59,0.12),transparent_68%)] blur-2xl"
        aria-hidden="true"
      />

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <span className="inline-block rounded-full border border-orange/25 bg-cream px-4 py-1 text-xs font-bold text-orange">
            كلشي لي محتاجو فبلاصة وحدة
          </span>
          <h2 className="mt-3 text-3xl font-bold text-navy sm:text-4xl">
            محرك وفاء متكامل، أتمتة ذكية، وحماية 100% فالسيرفر
          </h2>
          <p className="mt-3 text-base text-muted">
            من الطوابع والنقاط والكاشباك حتى WhatsApp Business الرسمي ومكافحة الغش — كلشي
            مصمم للسوق المغربي.
          </p>
        </div>

        {/* 6-Tile Asymmetric Bento Grid */}
        <div className="mt-12 grid grid-cols-1 gap-5 md:grid-cols-12">
          {/* TILE A: 3 Loyalty Engines Interactive Switcher */}
          <div className="glass-light flex flex-col justify-between rounded-[28px] p-6 sm:p-8 md:col-span-7">
            <div>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-navy text-orange">
                    <ActiveIcon className="h-5 w-5" />
                  </span>
                  <div>
                    <p className="text-xs font-bold text-orange">3 برامج وفاء مستقلة</p>
                    <h3 className="text-xl font-bold text-navy">
                      اختار النظام لي كيلائم محلك
                    </h3>
                  </div>
                </div>

                {/* Switcher pill */}
                <div
                  className="inline-flex rounded-full border border-line bg-canvas p-1"
                  role="tablist"
                  aria-label="أنواع برامج الوفاء"
                >
                  {(["stamps", "points", "cashback"] as const).map((key) => (
                    <button
                      key={key}
                      type="button"
                      role="tab"
                      aria-selected={engine === key}
                      onClick={() => setEngine(key)}
                      className={`min-h-8 cursor-pointer rounded-full px-3.5 text-xs font-bold transition-colors ${
                        engine === key
                          ? "bg-navy text-white"
                          : "text-muted hover:text-navy"
                      }`}
                    >
                      {ENGINE_DETAILS[key].label}
                    </button>
                  ))}
                </div>
              </div>

              <p className="mt-5 rounded-2xl bg-cream px-4 py-2.5 text-sm font-bold text-navy">
                مثال: {activeEngine.example}
              </p>
              <p className="mt-3 text-sm leading-relaxed text-muted">
                {activeEngine.description}
              </p>

              <ul className="mt-5 space-y-2.5">
                {activeEngine.bullets.map((b) => (
                  <li key={b} className="flex items-start gap-2.5 text-sm text-navy/90">
                    <Check className="mt-0.5 h-4 w-4 shrink-0 text-success" />
                    <span>{b}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* TILE B: Full-bleed Customer Retention Photo + Live Lock-Screen Push */}
          <div className="relative min-h-[340px] overflow-hidden rounded-[28px] border border-line bg-navy shadow-sm md:col-span-5">
            <Image
              src="/images/customer-retention.jpg"
              alt="زبون مغربي يتوصل بتذكير بطاقة الوفاء على هاتفه"
              fill
              sizes="(max-width: 768px) 100vw, 42vw"
              className="object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-navy/90 via-navy/30 to-transparent" />

            <div className="relative flex h-full flex-col justify-end p-5">
              <div className="glass-light rounded-2xl p-4">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-orange text-xs font-bold text-white">
                      دق
                    </span>
                    <span className="text-xs font-bold text-navy">مقهى دار القهوة</span>
                  </div>
                  <span className="text-[10px] font-semibold text-muted">دابا</span>
                </div>
                <p className="mt-2 text-xs font-semibold leading-relaxed text-navy">
                  بقى ليك غير طابع واحد (7/8) وتاخد قهوتك المختصة الجّاية فابور!
                </p>
              </div>
            </div>
          </div>

          {/* TILE C: Official WhatsApp Business API (Dark Navy) */}
          <div
            id="whatsapp"
            className="scroll-mt-24 flex flex-col justify-between rounded-[28px] bg-navy p-6 text-white shadow-md sm:p-8 md:col-span-6"
          >
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-success/20 px-3.5 py-1 text-xs font-bold text-success">
                <MessageSquare className="h-3.5 w-3.5" />
                <span>WhatsApp Business Platform الرسمي</span>
              </span>
              <h3 className="mt-4 text-2xl font-bold text-white">
                تواصل مع زبناءك فالمكان لي كيفتحوه كل نهار
              </h3>
              <p className="mt-2.5 text-sm leading-relaxed text-white/75">
                ربط رسمي عبر Meta Cloud API بقوالب معتمدة، مع احترام تام للقانون 09-08
                وموافقة مستقلة (Opt-in / Opt-out).
              </p>

              {/* Compact verified message bubble */}
              <div className="glass-dark mt-5 rounded-2xl p-4">
                <div className="flex items-center justify-between text-xs">
                  <span className="inline-flex items-center gap-1.5 font-bold text-white">
                    <Shield className="h-3.5 w-3.5 text-success" />
                    <span>حساب أعمال موثّق</span>
                  </span>
                  <span className="font-num text-[11px] text-success">✓✓ 10:15</span>
                </div>
                <p className="mt-2 text-xs leading-relaxed text-white/85">
                  السلام أمين، توحشناك! بطاقتك واجدة وهديتك كتسناك فالزيارة الجاية. لإيقاف
                  الرسائل رد بـ STOP.
                </p>
              </div>
            </div>

            <div className="mt-5 flex items-start gap-2 rounded-2xl border border-white/10 bg-white/5 p-3 text-[11px] leading-relaxed text-white/70">
              <Info className="mt-0.5 h-4 w-4 shrink-0 text-orange" />
              <span>
                شفافية التسعيرة: رسائل قوالب WhatsApp Business كتخضع لتعريفة Meta الرسمية
                حسب الاستعمال.
              </span>
            </div>
          </div>

          {/* TILE D: 6 Retention Automations (Soft Cream Glass) */}
          <div className="flex flex-col justify-between rounded-[28px] border border-white/80 bg-cream/85 p-6 shadow-[inset_0_1px_0_rgba(255,255,255,0.9),0_20px_50px_-24px_rgba(23,36,59,0.14)] backdrop-blur-xl sm:p-8 md:col-span-6">
            <div>
              <span className="inline-block rounded-full bg-surface px-3.5 py-1 text-xs font-bold text-orange">
                أتمتة خدامة 24/7
              </span>
              <h3 className="mt-3 text-2xl font-bold text-navy">
                6 حملات ذكية كترجّع الزبناء بلا مجهود يومي
              </h3>
              <p className="mt-2 text-sm text-muted">
                فعّل القوالب مرة وحدة، والنظام كيتكلف بالتذكير فاللحظة المناسبة لكل زبون.
              </p>
            </div>

            <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3">
              {AUTOMATIONS.map((auto) => {
                const Icon = auto.icon;
                return (
                  <div
                    key={auto.title}
                    className="rounded-2xl border border-orange/15 bg-surface p-3.5 transition-all hover:-translate-y-0.5 hover:border-orange/45 hover:shadow-xs"
                  >
                    <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-cream text-orange">
                      <Icon className="h-4 w-4" />
                    </span>
                    <p className="mt-2.5 text-xs font-bold text-navy">{auto.title}</p>
                    <p className="mt-0.5 text-[11px] text-muted">{auto.sub}</p>
                  </div>
                );
              })}
            </div>
          </div>

          {/* TILE E: Anti-Fraud & Staff PIN */}
          <div className="glass-light flex flex-col justify-between rounded-[28px] p-6 sm:p-7 md:col-span-5">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-success/10 px-3 py-1 text-xs font-bold text-success">
                <ShieldCheck className="h-3.5 w-3.5" />
                <span>حماية ضد الغش</span>
              </span>
              <h3 className="mt-3 text-xl font-bold text-navy">
                كل عملية محمية فالسيرفر وبكود PIN خاص
              </h3>
              <p className="mt-2 text-sm text-muted">
                منع تكرار QR، مهلة دنيا بين الطوابع، وصلاحيات واضحة لكل موظف مع Audit Log.
              </p>
            </div>

            <div className="mt-6 flex items-center justify-between rounded-2xl border border-line bg-canvas p-4">
              <div className="flex items-center gap-2.5">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-navy text-orange">
                  <Lock className="h-4 w-4" />
                </span>
                <div>
                  <p className="text-xs font-bold text-navy">تأكيد الموظف (PIN)</p>
                  <p className="text-[11px] text-muted">مرتبط بكل عملية سكان</p>
                </div>
              </div>
              <div className="flex gap-1.5" aria-hidden="true">
                {[1, 2, 3, 4].map((d) => (
                  <span
                    key={d}
                    className="flex h-8 w-8 items-center justify-center rounded-lg border border-line bg-surface font-num text-sm font-bold text-navy"
                  >
                    •
                  </span>
                ))}
              </div>
            </div>
          </div>

          {/* TILE F: Zero-App Counter QR Kit */}
          <div className="glass-light grid items-center gap-5 overflow-hidden rounded-[28px] p-6 sm:grid-cols-12 sm:p-7 md:col-span-7">
            <div className="sm:col-span-6">
              <span className="inline-block rounded-full bg-cream px-3 py-1 text-xs font-bold text-orange">
                جاهز فالكونطوار
              </span>
              <h3 className="mt-3 text-xl font-bold text-navy">
                اطبع QR ديالك وبدا تسجّل الزبناء فنفس النهار
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-muted">
                لا App Store لا Play Store. الزبون كيسكاني من الكاميرا العادية وكيتسجل فـ 15
                ثانية بـ OTP.
              </p>
            </div>
            <div className="relative aspect-[4/3] overflow-hidden rounded-2xl border border-line bg-cream sm:col-span-6">
              <Image
                src="/images/wow-qr-counter-stand.jpg"
                alt="حامل QR أنيق على كونطوار المحل"
                fill
                sizes="(max-width: 768px) 100vw, 28vw"
                className="object-cover"
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
