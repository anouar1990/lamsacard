"use client";

import React, { useState } from "react";
import { ChevronDown } from "lucide-react";

const FAQS = [
  {
    question: "واش الزبناء ديالي خاصهم يحملو شي تطبيق من App Store أو Play Store؟",
    answer:
      "لا نهائياً. الزبون كيسكاني غير رمز QR لي حاط فمحلك، كيدخل رقم تيليفونو وكيأكد برمز OTP، وكتفتح ليه بطاقتو مباشرة فمتصفح التيليفون مع إمكانية حفظها أو إضافتها لـ Apple Wallet و Google Wallet فاش تكون مفعلة.",
  },
  {
    question: "كيفاش لمسة كارد كتحمي محلي من الغش وتكرار الطوابع؟",
    answer:
      "جميع الحسابات والأرصدة كتدوز 100% فالسيرفر. كل موظف كيكون عندو كود PIN خاص بيه، تقدر تحدد مهلة زمنية دنيا بين كل طابعين، والنظام كيرفض أي عملية مكررة أو رصيد سالب وكيحفظ كل حركة فسجل التدقيق.",
  },
  {
    question: "واش نقدر نخدم بها إلا كان عندي أكثر من فرع أو عدة خدامة؟",
    answer:
      "إيه. باقة PRO كتدعم حتى 3 فروع وباقة BUSINESS حتى 10 فروع، مع صلاحيات مختلفة لكل موظف وتقارير منفصلة وموحدة لجميع الفروع.",
  },
  {
    question: "كيفاش كتخدم رسائل WhatsApp وواش كتحترم القانون المغربي؟",
    answer:
      "كنستعملو فقط منصة WhatsApp Business الرسمية من Meta بقوالب معتمدة. بالإضافة لهادشي، موافقة الزبون على التسويق كتتاخد بشكل مستقل على شروط البطاقة احتراماً للقانون 09-08، ومع حق إلغاء الاشتراك فأي لحظة.",
  },
  {
    question: "شحال ديال الوقت خاصني باش نبدا ونخرج أول بطاقة لمحلي؟",
    answer:
      "أقل من 5 دقائق. مسار الإعداد كيرشدك خطوة بخطوة: اسم المحل، اللوغو والألوان، نوع البرنامج، القواعد، معاينة البطاقة، وتحميل رمز QR جاهز للطباعة.",
  },
];

export function FaqSection() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <section id="faq" className="scroll-mt-24 bg-surface py-20 sm:py-24">
      <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
        <div className="text-center">
          <span className="inline-block rounded-full bg-cream px-3.5 py-1 text-xs font-bold text-orange">
            الأسئلة الشائعة
          </span>
          <h2 className="mt-3 text-3xl font-bold text-navy sm:text-4xl">
            عندك شي سؤال قبل ما تبدا؟
          </h2>
        </div>

        <div className="mt-10 space-y-3">
          {FAQS.map((item, idx) => {
            const isOpen = openIndex === idx;
            return (
              <div
                key={item.question}
                className="overflow-hidden rounded-2xl border border-line bg-surface"
              >
                <button
                  type="button"
                  onClick={() => setOpenIndex(isOpen ? null : idx)}
                  aria-expanded={isOpen}
                  className="flex min-h-14 w-full cursor-pointer items-center justify-between gap-4 px-5 py-4 text-start text-base font-bold text-navy transition-colors hover:bg-canvas"
                >
                  <span>{item.question}</span>
                  <ChevronDown
                    className={`h-5 w-5 shrink-0 text-orange transition-transform duration-200 ${
                      isOpen ? "rotate-180" : ""
                    }`}
                  />
                </button>
                {isOpen ? (
                  <div className="border-t border-line px-5 py-4 text-sm leading-relaxed text-muted">
                    {item.answer}
                  </div>
                ) : null}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
