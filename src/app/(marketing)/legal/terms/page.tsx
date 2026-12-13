import React from "react";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "شروط الاستخدام",
  description: "شروط وأحكام استخدام منصة لمسة كارد لأصحاب المحلات التجارية.",
};

export default function TermsPage() {
  return (
    <section className="py-16 sm:py-20">
      <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
        <div className="rounded-3xl border border-line bg-surface p-7 sm:p-10">
          <span className="inline-block rounded-full bg-cream px-3 py-1 text-xs font-bold text-orange">
            الشروط والأحكام
          </span>
          <h1 className="mt-3 text-3xl font-bold text-navy">شروط استخدام لمسة كارد</h1>

          <div className="mt-8 space-y-6 text-sm leading-relaxed text-muted">
            <div>
              <h2 className="text-lg font-bold text-navy">1. طبيعة الخدمة</h2>
              <p className="mt-2">
                توفّر لمسة كارد (LamsaCard) منصة سحابية (SaaS) لإنشاء وإدارة بطاقات الوفاء
                الرقمية (الطوابع، النقاط، والكاشباك) وأدوات إرجاع الزبناء للمحلات والشركات.
              </p>
            </div>

            <div>
              <h2 className="text-lg font-bold text-navy">2. الاشتراكات والأداء</h2>
              <p className="mt-2">
                تتوفر المنصة بباقات شهرية وسنوية بدون التزام طويل الأمد. يمكن لصاحب الحساب
                ترقية الباقة أو تخفيضها أو إلغاء الاشتراك وفق فترة السماح المحددة في لوحة
                الفوترة.
              </p>
            </div>

            <div>
              <h2 className="text-lg font-bold text-navy">
                3. رسائل WhatsApp Business والمسؤولية التسويقية
              </h2>
              <p className="mt-2">
                يُمنع إرسال أي رسائل تسويقية لزبناء لم يمنحوا موافقتهم الصريحة. تتم رسائل
                WhatsApp حصرياً عبر منصة WhatsApp Business الرسمية من Meta وتخضع لتسعيرتها
                وشروط قوالبها المعتمدة.
              </p>
            </div>

            <div>
              <h2 className="text-lg font-bold text-navy">4. أمان الحساب ومكافحة التلاعب</h2>
              <p className="mt-2">
                صاحب المحل مسؤول عن إدارة صلاحيات موظفيه وأكواد PIN الخاصة بهم. تحتفظ
                المنصة بسجلات تدقيق (Audit Logs) لضمان نزاهة عمليات الطوابع والنقاط
                والكاشباك.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
