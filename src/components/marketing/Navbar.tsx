"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Menu, X, ChevronDown } from "lucide-react";
import { LamsaLogo } from "@/components/brand/LamsaLogo";
import { INDUSTRIES } from "@/data/industries";

const NAV_LINKS = [
  { href: "/#how-it-works", label: "كيفاش كتخدم" },
  { href: "/#programs", label: "برامج الوفاء" },
  { href: "/pricing", label: "الأثمنة" },
  { href: "/#faq", label: "الأسئلة" },
];

export function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [industriesOpen, setIndustriesOpen] = useState(false);

  return (
    <header className="pointer-events-none sticky top-3 z-50 mx-auto w-full max-w-6xl px-4 sm:px-6">
      <div className="glass-pill pointer-events-auto flex h-16 items-center justify-between gap-4 rounded-full px-4 sm:px-6">
        <Link
          href="/"
          className="inline-flex min-h-11 items-center rounded-full focus-visible:outline-orange"
          aria-label="لمسة كارد - الصفحة الرئيسية"
        >
          <LamsaLogo variant="dark" size="sm" />
        </Link>

        {/* Desktop navigation */}
        <nav className="hidden items-center gap-1 lg:flex" aria-label="التنقل الرئيسي">
          {NAV_LINKS.slice(0, 2).map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="rounded-full px-3.5 py-2 text-sm font-semibold text-navy/80 transition-colors hover:bg-cream hover:text-navy"
            >
              {link.label}
            </Link>
          ))}

          {/* Industries dropdown */}
          <div
            className="relative"
            onMouseEnter={() => setIndustriesOpen(true)}
            onMouseLeave={() => setIndustriesOpen(false)}
          >
            <button
              type="button"
              onClick={() => setIndustriesOpen((prev) => !prev)}
              aria-expanded={industriesOpen}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-full px-3.5 py-2 text-sm font-semibold text-navy/80 transition-colors hover:bg-cream hover:text-navy"
            >
              <span>القطاعات</span>
              <ChevronDown
                className={`h-4 w-4 transition-transform duration-200 ${
                  industriesOpen ? "rotate-180" : ""
                }`}
              />
            </button>

            {industriesOpen ? (
              <div className="absolute start-0 top-full pt-3">
                <div className="glass-light grid w-[460px] grid-cols-2 gap-1.5 rounded-3xl p-3">
                  {INDUSTRIES.map((ind) => (
                    <Link
                      key={ind.slug}
                      href={`/industries/${ind.slug}`}
                      onClick={() => setIndustriesOpen(false)}
                      className="rounded-2xl px-3.5 py-2.5 text-sm font-semibold text-navy transition-colors hover:bg-cream hover:text-orange"
                    >
                      {ind.shortName}
                    </Link>
                  ))}
                </div>
              </div>
            ) : null}
          </div>

          {NAV_LINKS.slice(2).map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="rounded-full px-3.5 py-2 text-sm font-semibold text-navy/80 transition-colors hover:bg-cream hover:text-navy"
            >
              {link.label}
            </Link>
          ))}
        </nav>

        {/* Desktop actions */}
        <div className="hidden items-center gap-2.5 lg:flex">
          <Link
            href="/login"
            className="inline-flex min-h-10 items-center rounded-full px-4 text-sm font-semibold text-navy/85 transition-colors hover:bg-canvas hover:text-navy"
          >
            تسجيل الدخول
          </Link>
          <Link
            href="/onboarding"
            className="inline-flex min-h-10 items-center justify-center rounded-full bg-orange px-5 text-sm font-bold text-white shadow-[0_10px_24px_-8px_rgba(244,122,56,0.6)] transition-all hover:-translate-y-0.5 hover:bg-orange-hover"
          >
            صايب بطاقة محلك
          </Link>
        </div>

        {/* Mobile menu toggle */}
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-expanded={mobileOpen}
          aria-label={mobileOpen ? "إغلاق القائمة" : "فتح القائمة"}
          className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-navy/10 bg-canvas text-navy lg:hidden"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Mobile detached drawer */}
      {mobileOpen ? (
        <div className="glass-light pointer-events-auto mt-2 rounded-3xl p-4 lg:hidden">
          <nav className="flex flex-col gap-1" aria-label="قائمة الهاتف">
            {NAV_LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setMobileOpen(false)}
                className="flex min-h-11 items-center rounded-2xl px-3.5 text-base font-semibold text-navy hover:bg-cream"
              >
                {link.label}
              </Link>
            ))}

            <div className="mt-2 border-t border-line pt-3">
              <p className="px-3 text-xs font-bold text-muted">القطاعات المغربية</p>
              <div className="mt-2 grid grid-cols-2 gap-1.5">
                {INDUSTRIES.map((ind) => (
                  <Link
                    key={ind.slug}
                    href={`/industries/${ind.slug}`}
                    onClick={() => setMobileOpen(false)}
                    className="flex min-h-10 items-center rounded-2xl bg-canvas px-3 text-sm font-medium text-navy hover:bg-cream hover:text-orange"
                  >
                    {ind.shortName}
                  </Link>
                ))}
              </div>
            </div>

            <div className="mt-4 flex flex-col gap-2.5 border-t border-line pt-4">
              <Link
                href="/onboarding"
                onClick={() => setMobileOpen(false)}
                className="flex min-h-12 items-center justify-center rounded-full bg-orange px-5 text-sm font-bold text-white transition-colors hover:bg-orange-hover"
              >
                صايب بطاقة محلك
              </Link>
              <Link
                href="/login"
                onClick={() => setMobileOpen(false)}
                className="flex min-h-11 items-center justify-center rounded-full border border-line bg-surface px-5 text-sm font-semibold text-navy"
              >
                تسجيل الدخول
              </Link>
            </div>
          </nav>
        </div>
      ) : null}
    </header>
  );
}
