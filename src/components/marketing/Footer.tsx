import React from "react";
import Link from "next/link";
import { Mail, MapPin, Globe } from "lucide-react";
import { LamsaLogo } from "@/components/brand/LamsaLogo";
import { INDUSTRIES } from "@/data/industries";

export function Footer() {
  return (
    <footer className="border-t border-line bg-navy text-white">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-4">
          {/* Brand column */}
          <div className="space-y-4">
            <LamsaLogo variant="light" size="md" />
            <p className="text-sm leading-relaxed text-white/75">
              خلي زبناءك يرجعو عندك، وكافئهم على كل زيارة. منصة مغربية لبطاقات الوفاء الرقمية
              وإرجاع الزبناء بلا تطبيق.
            </p>
            <div className="space-y-2 pt-2 text-sm text-white/80">
              <p className="flex items-center gap-2">
                <MapPin className="h-4 w-4 shrink-0 text-orange" />
                <span>الدار البيضاء، المملكة المغربية</span>
              </p>
              <p className="flex items-center gap-2">
                <Mail className="h-4 w-4 shrink-0 text-orange" />
                <a
                  href="mailto:hello@lamsacard.ma"
                  className="font-num transition-colors hover:text-orange"
                >
                  hello@lamsacard.ma
                </a>
              </p>
            </div>
          </div>

          {/* Product links */}
          <div>
            <h3 className="text-sm font-bold text-white">المنصة</h3>
            <ul className="mt-4 space-y-2.5 text-sm text-white/75">
              <li>
                <Link href="/#how-it-works" className="transition-colors hover:text-orange">
                  كيفاش كتخدم لمسة كارد
                </Link>
              </li>
              <li>
                <Link href="/#programs" className="transition-colors hover:text-orange">
                  الطوابع، النقاط، والكاشباك
                </Link>
              </li>
              <li>
                <Link href="/#whatsapp" className="transition-colors hover:text-orange">
                  ربط WhatsApp Business
                </Link>
              </li>
              <li>
                <Link href="/pricing" className="transition-colors hover:text-orange">
                  الأثمنة والباقات
                </Link>
              </li>
              <li>
                <Link href="/onboarding" className="transition-colors hover:text-orange">
                  صايب بطاقة محلك
                </Link>
              </li>
            </ul>
          </div>

          {/* Industries */}
          <div>
            <h3 className="text-sm font-bold text-white">القطاعات المغربية</h3>
            <ul className="mt-4 grid grid-cols-1 gap-2 text-sm text-white/75">
              {INDUSTRIES.map((industry) => (
                <li key={industry.slug}>
                  <Link
                    href={`/industries/${industry.slug}`}
                    className="transition-colors hover:text-orange"
                  >
                    {industry.shortName}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Legal & Localization */}
          <div className="space-y-6">
            <div>
              <h3 className="text-sm font-bold text-white">الشركة والقانون</h3>
              <ul className="mt-4 space-y-2.5 text-sm text-white/75">
                <li>
                  <Link href="/legal/privacy" className="transition-colors hover:text-orange">
                    سياسة الخصوصية (القانون 09-08)
                  </Link>
                </li>
                <li>
                  <Link href="/legal/terms" className="transition-colors hover:text-orange">
                    شروط الاستخدام
                  </Link>
                </li>
                <li>
                  <Link href="/contact" className="transition-colors hover:text-orange">
                    تواصل معنا
                  </Link>
                </li>
              </ul>
            </div>

            <div className="rounded-2xl border border-white/10 bg-white/5 p-3.5">
              <div className="flex items-center gap-2 text-xs font-semibold text-white">
                <Globe className="h-4 w-4 text-orange" />
                <span>اللغة</span>
              </div>
              <div className="mt-2.5 flex flex-wrap gap-1.5 text-xs">
                <span className="rounded-lg bg-orange px-2.5 py-1 font-semibold text-white">
                  الدارجة المغربية
                </span>
                <span className="rounded-lg border border-white/15 px-2.5 py-1 text-white/60">
                  Français (قريباً)
                </span>
                <span className="rounded-lg border border-white/15 px-2.5 py-1 text-white/60">
                  English (قريباً)
                </span>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-white/10 pt-6 text-xs text-white/60 sm:flex-row">
          <p>© <span className="font-num">2026</span> لمسة كارد (LamsaCard). جميع الحقوق محفوظة.</p>
          <p>مصممة للمحلات والعلامات المغربية — مع جاهزية للتوسع المغاربي.</p>
        </div>
      </div>
    </footer>
  );
}
