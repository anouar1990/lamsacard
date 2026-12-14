"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Award,
  BarChart3,
  CreditCard,
  ExternalLink,
  FileBarChart2,
  LogOut,
  Megaphone,
  QrCode,
  Shield,
  Users,
} from "lucide-react";
import { LamsaLogo } from "@/components/brand/LamsaLogo";

interface DashboardShellProps {
  businessName: string;
  businessSlug: string;
  userEmail: string;
  role: string;
  children: React.ReactNode;
}

const NAV_ITEMS = [
  { href: "/dashboard", label: "نظرة عامة", icon: BarChart3 },
  { href: "/dashboard/scanner", label: "سكانير QR", icon: QrCode },
  { href: "/dashboard/programs", label: "برامج الوفاء", icon: Award },
  { href: "/dashboard/customers", label: "الزبناء CRM", icon: Users },
  { href: "/dashboard/marketing", label: "التسويق والأتمتة", icon: Megaphone },
  { href: "/dashboard/reports", label: "التقارير", icon: FileBarChart2 },
  { href: "/dashboard/team", label: "الفريق والأمان", icon: Shield },
  { href: "/dashboard/billing", label: "الاشتراك والفواتير", icon: CreditCard },
];

export function DashboardShell({
  businessName,
  businessSlug,
  userEmail,
  role,
  children,
}: DashboardShellProps) {
  const pathname = usePathname();

  return (
    <div className="min-h-screen bg-canvas lg:flex">
      {/* Desktop RTL Sidebar */}
      <aside className="hidden w-68 shrink-0 flex-col justify-between border-e border-line bg-navy p-5 text-white lg:flex">
        <div>
          <Link href="/dashboard" className="inline-block">
            <LamsaLogo variant="light" size="sm" />
          </Link>

          <div className="mt-6 rounded-2xl border border-white/10 bg-white/5 p-3.5">
            <p className="truncate text-sm font-bold text-white">{businessName}</p>
            <p className="font-num mt-0.5 truncate text-[11px] text-white/65">
              /c/{businessSlug}
            </p>
            <Link
              href={`/c/${businessSlug}`}
              target="_blank"
              className="mt-2.5 inline-flex items-center gap-1 text-[11px] font-bold text-navy underline decoration-orange decoration-2 underline-offset-4 hover:text-success"
            >
              <span>افتح صفحة تسجيل الزبون</span>
              <ExternalLink className="h-3 w-3" />
            </Link>
          </div>

          <nav className="mt-6 space-y-1.5" aria-label="قائمة لوحة التحكم">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const active =
                item.href === "/dashboard"
                  ? pathname === "/dashboard"
                  : pathname.startsWith(item.href);

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex min-h-11 items-center gap-3 rounded-xl px-3.5 text-sm font-semibold transition-colors ${
                    active
                      ? "bg-orange text-navy shadow-sm"
                      : "text-white/75 hover:bg-white/10 hover:text-white"
                  }`}
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="border-t border-white/10 pt-4">
          <p className="font-num truncate text-xs text-white/70">{userEmail}</p>
          <p className="mt-0.5 text-[11px] text-white/50">
            الدور: {role === "owner" ? "صاحب المحل" : role === "manager" ? "مدير" : "موظف"}
          </p>
          <form action="/api/auth/signout" method="post" className="mt-3">
            <button
              type="submit"
              className="inline-flex min-h-10 w-full cursor-pointer items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/5 text-xs font-bold text-white/85 hover:bg-white/10"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span>تسجيل الخروج</span>
            </button>
          </form>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Mobile top nav */}
        <header className="sticky top-0 z-40 border-b border-line bg-surface/95 px-4 py-3 backdrop-blur-md lg:hidden">
          <div className="flex items-center justify-between gap-2">
            <span className="truncate text-sm font-bold text-navy">{businessName}</span>
            <form action="/api/auth/signout" method="post">
              <button
                type="submit"
                className="inline-flex h-9 items-center gap-1 rounded-full border border-line px-3 text-xs font-semibold text-muted"
              >
                <LogOut className="h-3.5 w-3.5" />
                <span>خروج</span>
              </button>
            </form>
          </div>
          <nav className="mt-2.5 flex gap-1.5 overflow-x-auto pb-1">
            {NAV_ITEMS.map((item) => {
              const active =
                item.href === "/dashboard"
                  ? pathname === "/dashboard"
                  : pathname.startsWith(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-bold ${
                    active ? "bg-navy text-white" : "bg-canvas text-muted"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </header>

        <main className="mx-auto w-full max-w-6xl flex-1 p-4 sm:p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
}
