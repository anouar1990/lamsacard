export interface PricingPlan {
  code: "starter" | "pro" | "business";
  name: string;
  subtitle: string;
  monthlyPriceMad: number;
  yearlyMonthlyEquivalentMad: number;
  yearlyTotalMad: number;
  highlighted?: boolean;
  badge?: string;
  ctaLabel: string;
  features: string[];
}

export const PRICING_PLANS: PricingPlan[] = [
  {
    code: "starter",
    name: "STARTER",
    subtitle: "مناسبة لمحل واحد باغي يبدا الوفاء الرقمي ببساطة.",
    monthlyPriceMad: 99,
    yearlyMonthlyEquivalentMad: 82,
    yearlyTotalMad: 990,
    ctaLabel: "ابدا بباقة STARTER",
    features: [
      "فرع واحد (موقع واحد)",
      "برنامج وفاء واحد (طوابع أو نقاط أو كاشباك)",
      "سكانير QR بالكاميرا + حماية بـ PIN",
      "قاعدة زبناء CRM أساسية وتصدير المعطيات",
      "تقارير أساسية للزيارات والهدايا",
      "بطاقة ويب بلا تطبيق + دعم Wallet حسب التوفر",
    ],
  },
  {
    code: "pro",
    name: "PRO",
    subtitle: "الأفضل للمحلات لي بغات ترجع الزبناء أوتوماتيكياً وتكبر المبيعات.",
    monthlyPriceMad: 199,
    yearlyMonthlyEquivalentMad: 165,
    yearlyTotalMad: 1990,
    highlighted: true,
    badge: "الأكثر اختياراً",
    ctaLabel: "ابدا بباقة PRO",
    features: [
      "حتى 3 فروع تحت نفس الحساب",
      "جميع أنواع البرامج (الطوابع، النقاط، الكاشباك)",
      "تصنيف الزبناء (الجدد، الوفيّين، الغائبين)",
      "أتمتة التسويق (عيد الميلاد، الرجوع بعد 30 يوم، التذكير بالهدية)",
      "ربط WhatsApp Business Platform الرسمي (حسب تسعيرة Meta)",
      "تحليلات متقدمة لمعدل الرجوع وأداء الحملات",
    ],
  },
  {
    code: "business",
    name: "BUSINESS",
    subtitle: "للعلامات التجارية والفرق لي عندها عدة فروع وموظفين.",
    monthlyPriceMad: 399,
    yearlyMonthlyEquivalentMad: 332,
    yearlyTotalMad: 3990,
    ctaLabel: "ابدا بباقة BUSINESS",
    features: [
      "حتى 10 فروع بإدارة مركزية",
      "حسابات موظفين متعددين مع أدوار و PIN لكل فرد",
      "مراقبة متقدمة لمكافحة الغش وسجل التدقيق Audit Log",
      "أتمتة متقدمة وحملات إحالة وتقييمات Google",
      "تقارير أسبوعية وشهرية مفصلة لكل فرع",
      "دعم أولوية ومواكبة فالإعداد",
    ],
  },
];

export const PRICING_NOTES = [
  "الأثمنة المعروضة هي أثمنة انطلاقة مقترحة، بدون التزام طويل وتقدر تبدل أو توقف اشتراكك وقتما بغيتي.",
  "رسائل WhatsApp Business كتمر عبر منصة Meta الرسمية، وتسعيرة المحادثات كتتطبق بشفافية حسب تعريفة Meta الرسمية واختيارك للحملات.",
  "النظام مصمم بمرونة باش يدعم وسائل الأداء المعتمدة فالمغرب عند الإطلاق التجاري الكامل.",
];
