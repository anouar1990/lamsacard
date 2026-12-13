"use client";

import React, { useState } from "react";
import { CheckCircle2, Mail, MapPin, Send } from "lucide-react";

export default function ContactPage() {
  const [name, setName] = useState("");
  const [business, setBusiness] = useState("");
  const [phone, setPhone] = useState("");
  const [message, setMessage] = useState("");
  const [submitted, setSubmitted] = useState(false);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim() || !phone.trim() || !message.trim()) return;
    setSubmitted(true);
  }

  return (
    <section className="py-16 sm:py-20">
      <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
        <div className="grid gap-8 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <span className="inline-block rounded-full bg-cream px-3.5 py-1 text-xs font-bold text-orange">
              تواصل معنا
            </span>
            <h1 className="mt-3 text-3xl font-bold text-navy">
              عندك محل وبغيتي استشارة سريعة؟
            </h1>
            <p className="mt-3 text-sm leading-relaxed text-muted">
              سواء عندك فرع واحد أو شبكة فروع فالمغرب، فريق لمسة كارد كيساعدك تختار أنسب
              برنامج وفاء لمحلك.
            </p>

            <div className="mt-8 space-y-4 rounded-3xl border border-line bg-surface p-6 text-sm">
              <div className="flex items-start gap-3">
                <Mail className="mt-0.5 h-5 w-5 text-orange" />
                <div>
                  <p className="font-bold text-navy">البريد الإلكتروني</p>
                  <a
                    href="mailto:hello@lamsacard.ma"
                    className="font-num text-muted hover:text-orange"
                  >
                    hello@lamsacard.ma
                  </a>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <MapPin className="mt-0.5 h-5 w-5 text-orange" />
                <div>
                  <p className="font-bold text-navy">المقر</p>
                  <p className="text-muted">الدار البيضاء، المملكة المغربية</p>
                </div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-7">
            <div className="rounded-3xl border border-line bg-surface p-6 sm:p-8">
              {submitted ? (
                <div className="py-8 text-center">
                  <CheckCircle2 className="mx-auto h-12 w-12 text-success" />
                  <h2 className="mt-4 text-xl font-bold text-navy">
                    شكراً {name}، تم حفظ رسالتك فمعاينة النموذج
                  </h2>
                  <p className="mt-2 text-sm text-muted">
                    ملاحظة شفافة: الإرسال التلقائي للخادم غادي يتفعّل فـ المرحلة 3. تقدر
                    تتواصل معنا مباشرة عبر{" "}
                    <a
                      href="mailto:hello@lamsacard.ma"
                      className="font-num font-bold text-orange underline"
                    >
                      hello@lamsacard.ma
                    </a>
                    .
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setSubmitted(false);
                      setName("");
                      setBusiness("");
                      setPhone("");
                      setMessage("");
                    }}
                    className="mt-6 min-h-11 cursor-pointer rounded-xl border border-line px-5 text-sm font-semibold text-navy hover:bg-canvas"
                  >
                    إرسال رسالة أخرى
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="contact-name"
                        className="mb-1.5 block text-xs font-bold text-navy"
                      >
                        الاسم الكامل *
                      </label>
                      <input
                        id="contact-name"
                        type="text"
                        required
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="مثلاً: يوسف العلمي"
                        className="min-h-11 w-full rounded-xl border border-line bg-canvas px-3.5 text-sm text-navy placeholder:text-muted/60 focus:border-orange focus:bg-surface"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="contact-business"
                        className="mb-1.5 block text-xs font-bold text-navy"
                      >
                        اسم المحل أو العلامة
                      </label>
                      <input
                        id="contact-business"
                        type="text"
                        value={business}
                        onChange={(e) => setBusiness(e.target.value)}
                        placeholder="مثلاً: مقهى دار القهوة"
                        className="min-h-11 w-full rounded-xl border border-line bg-canvas px-3.5 text-sm text-navy placeholder:text-muted/60 focus:border-orange focus:bg-surface"
                      />
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="contact-phone"
                      className="mb-1.5 block text-xs font-bold text-navy"
                    >
                      رقم الهاتف المغربي *
                    </label>
                    <input
                      id="contact-phone"
                      type="tel"
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+212 6XX XXX XXX"
                      dir="ltr"
                      className="font-num min-h-11 w-full rounded-xl border border-line bg-canvas px-3.5 text-end text-sm text-navy placeholder:text-muted/60 focus:border-orange focus:bg-surface"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="contact-message"
                      className="mb-1.5 block text-xs font-bold text-navy"
                    >
                      شنو نوع نشاطك وكيفاش نقدر نعاونوك؟ *
                    </label>
                    <textarea
                      id="contact-message"
                      rows={4}
                      required
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      placeholder="كتب لينا عدد الفروع ونوع برنامج الوفاء لي بغيتي..."
                      className="w-full rounded-xl border border-line bg-canvas p-3.5 text-sm text-navy placeholder:text-muted/60 focus:border-orange focus:bg-surface"
                    />
                  </div>

                  <button
                    type="submit"
                    className="inline-flex min-h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-2xl bg-orange px-6 text-sm font-bold text-white transition-colors hover:bg-orange-hover"
                  >
                    <Send className="h-4 w-4" />
                    <span>إرسال الطلب</span>
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
