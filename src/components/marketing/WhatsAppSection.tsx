import React from "react";
import { CheckCircle2, Info, MessageSquare, Shield } from "lucide-react";

const WHATSAPP_POINTS = [
  "ربط رسمي عبر WhatsApp Business Platform (Meta Cloud API) — بلا أدوات غير رسمية أو خطر حظر الرقم.",
  "قوالب رسائل معتمدة بالدارجة أو الفرنسية مع متابعة دقيقة لحالة التسليم والقراءة.",
  "احترام كامل للقانون المغربي 09-08: موافقة تسويقية مستقلة (Opt-in) وإلغاء الاشتراك بضغطة وحدة (Opt-out).",
  "دعم إشعارات Apple Wallet و Google Wallet حيثما تكون متوفرة تقنياً.",
];

export function WhatsAppSection() {
  return (
    <section id="whatsapp" className="scroll-mt-20 py-20 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid items-center gap-10 rounded-[32px] border border-line bg-surface p-6 shadow-xs sm:p-10 lg:grid-cols-12 lg:gap-12 lg:p-12">
          {/* Copy */}
          <div className="lg:col-span-7">
            <span className="inline-flex items-center gap-2 rounded-full bg-success/10 px-3.5 py-1 text-xs font-bold text-success">
              <MessageSquare className="h-3.5 w-3.5" />
              <span>WhatsApp Business الرسمي</span>
            </span>

            <h2 className="mt-4 text-3xl font-bold text-navy sm:text-4xl">
              تواصل مع زبناءك فالمكان لي كيفتحوه كل نهار
            </h2>

            <p className="mt-4 text-base leading-relaxed text-muted">
              فالمغرب، واتساب هو أقوى قناة باش ترجع الزبون لمحلك. لمسة كارد مبنية على منصة
              WhatsApp Business الرسمية باش رسائلك توصل بشكل احترافي، قانوني، وموثوق.
            </p>

            <ul className="mt-6 space-y-3.5">
              {WHATSAPP_POINTS.map((point) => (
                <li key={point} className="flex items-start gap-2.5 text-sm text-navy/90">
                  <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-success" />
                  <span>{point}</span>
                </li>
              ))}
            </ul>

            <div className="mt-6 flex items-start gap-2.5 rounded-2xl border border-line bg-canvas p-4 text-xs leading-relaxed text-muted">
              <Info className="mt-0.5 h-4 w-4 shrink-0 text-navy" />
              <span>
                <strong className="font-bold text-navy">ملاحظة شفافة حول التسعيرة:</strong>{" "}
                إرسال قوالب WhatsApp Business كيخضع لتسعيرة Meta الرسمية حسب نوع المحادثة
                والكمية — ما كنواعدوش برسائل واتساب مجانية بلا تحقق من تكلفة المزود.
              </span>
            </div>
          </div>

          {/* Realistic WhatsApp message preview */}
          <div className="lg:col-span-5">
            <div className="overflow-hidden rounded-3xl border border-line bg-canvas shadow-md">
              {/* Header */}
              <div className="flex items-center justify-between bg-navy px-4 py-3.5 text-white">
                <div className="flex items-center gap-3">
                  <span className="flex h-10 w-10 items-center justify-center rounded-full bg-orange text-sm font-bold text-white">
                    دق
                  </span>
                  <div>
                    <p className="flex items-center gap-1.5 text-sm font-bold">
                      <span>مقهى دار القهوة</span>
                      <Shield className="h-3.5 w-3.5 text-success" />
                    </p>
                    <p className="text-[11px] text-white/70">حساب أعمال موثّق · قالب معتمد</p>
                  </div>
                </div>
                <span className="font-num text-[11px] text-white/60">10:15</span>
              </div>

              {/* Conversation canvas */}
              <div className="space-y-3 p-4">
                <div className="rounded-2xl rounded-tr-sm border border-line bg-surface p-4 text-sm leading-relaxed text-navy shadow-2xs">
                  <p className="font-bold text-navy">السلام أمين، توحشناك فدار القهوة!</p>
                  <p className="mt-1.5 text-muted">
                    بقى ليك غير طابع واحد (7/8) فبطاقة الوفاء ديالك باش تاخد قهوتك المختصة
                    الجّاية فابور.
                  </p>
                  <div className="mt-3 rounded-xl bg-cream px-3 py-2 text-xs font-semibold text-navy">
                    رابط بطاقتك الرقمية محفوظ ومستعد فكل وقت
                  </div>
                  <div className="mt-3 flex items-center justify-between border-t border-line pt-2.5 text-[11px] text-muted">
                    <span>بغيتي توقف هاد الرسائل؟ رد بـ STOP</span>
                    <span className="font-num text-success">✓✓ 10:15</span>
                  </div>
                </div>

                <div className="flex items-center justify-between rounded-2xl bg-surface/80 px-3.5 py-2.5 text-xs text-muted">
                  <span>حالة الموافقة (Opt-in)</span>
                  <span className="rounded-full bg-success/10 px-2.5 py-0.5 font-semibold text-success">
                    مفعّلة بموافقة الزبون
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
