import React from "react";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "سياسة الخصوصية وحماية المعطيات",
  description:
    "سياسة حماية المعطيات الشخصية في منصة لمسة كارد وفق مقتضيات القانون المغربي رقم 09-08.",
};

export default function PrivacyPage() {
  return (
    <section className="py-16 sm:py-20">
      <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
        <div className="rounded-3xl border border-line bg-surface p-7 sm:p-10">
          <span className="inline-block rounded-full bg-cream px-3 py-1 text-xs font-bold text-orange">
            الخصوصية والامتثال القانوني
          </span>
          <h1 className="mt-3 text-3xl font-bold text-navy">
            سياسة الخصوصية وحماية المعطيات الشخصية
          </h1>
          <p className="mt-3 text-sm text-muted">
            تلتزم منصة لمسة كارد (LamsaCard) بحماية المعطيات ذات الطابع الشخصي لأصحاب
            المحلات وزبنائهم وفق مبادئ القانون المغربي رقم 09-08 المتعلق بحماية الأشخاص
            الذاتيين تجاه معالجة المعطيات ذات الطابع الشخصي.
          </p>

          <div className="mt-8 space-y-6 text-sm leading-relaxed text-navy/90">
            <div>
              <h2 className="text-lg font-bold text-navy">1. فصل معطيات كل محل</h2>
              <p className="mt-2 text-muted">
                كل محل تجاري مسجل فـ لمسة كارد عندو قاعدة زبناء معزولة تقنياً عبر سياسات
                عزل صارمة (Row Level Security). لا يمكن لأي محل الاطلاع على معطيات زبناء
                محل آخر.
              </p>
            </div>

            <div>
              <h2 className="text-lg font-bold text-navy">
                2. الموافقة التسويقية المستقلة (Opt-in / Opt-out)
              </h2>
              <p className="mt-2 text-muted">
                عند انضمام الزبون لبرنامج الوفاء عبر QR، يتم فصل الموافقة على شروط بطاقة
                الوفاء عن الموافقة على استقبال رسائل التسويق عبر WhatsApp أو الإشعارات.
                يمكن للزبون سحب موافقته التسويقية في أي وقت من صفحة بطاقته الرقمية.
              </p>
            </div>

            <div>
              <h2 className="text-lg font-bold text-navy">3. المعطيات المجمّعة والغرض منها</h2>
              <p className="mt-2 text-muted">
                نجمع فقط المعطيات الضرورية لتشغيل بطاقة الوفاء: رقم الهاتف للتحقق عبر OTP،
                الاسم، سجل الزيارات والأرصدة، وتاريخ الميلاد الاختياري لحملات عيد الميلاد.
              </p>
            </div>

            <div>
              <h2 className="text-lg font-bold text-navy">4. حقوق الزبون</h2>
              <p className="mt-2 text-muted">
                يحق لكل زبون طلب الاطلاع على معطياته، تصحيحها، أو حذفها، كما يحق لصاحب
                المحل تصدير قاعدة زبنائه وفق الإطار القانوني المعمول به. للتواصل بخصوص
                الخصوصية:{" "}
                <a
                  href="mailto:privacy@lamsacard.ma"
                  className="font-num font-semibold text-orange underline"
                >
                  privacy@lamsacard.ma
                </a>
                .
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
