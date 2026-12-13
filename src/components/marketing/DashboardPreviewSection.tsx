"use client";

import React, { useState } from "react";
import {
  BarChart3,
  Check,
  QrCode,
  ShieldCheck,
  Users,
  ScanLine,
  Lock,
} from "lucide-react";

type PreviewTab = "overview" | "scanner" | "crm";

const SAMPLE_CUSTOMERS = [
  {
    name: "أمين بنعلي",
    phone: "+212 6•• ••• 412",
    visits: "12",
    balance: "7 / 8 طوابع",
    status: "وفيّ",
    consent: "موافق",
  },
  {
    name: "سلمى بناني",
    phone: "+212 6•• ••• 889",
    visits: "6",
    balance: "4 / 8 طوابع",
    status: "نشيط",
    consent: "موافق",
  },
  {
    name: "كريم التازي",
    phone: "+212 7•• ••• 105",
    visits: "3",
    balance: "2 / 8 طوابع",
    status: "غائب 30 يوم",
    consent: "بدون تسويق",
  },
];

export function DashboardPreviewSection() {
  const [tab, setTab] = useState<PreviewTab>("overview");

  return (
    <section className="relative overflow-hidden bg-cream py-20 sm:py-24">
      <div
        className="pointer-events-none absolute start-1/2 top-1/2 h-[460px] w-[780px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle_at_center,rgba(244,122,56,0.15),transparent_68%)] blur-2xl"
        aria-hidden="true"
      />
      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <span className="inline-block rounded-full border border-orange/25 bg-surface px-4 py-1 text-xs font-bold text-orange">
            معاينة واجهة لوحة القيادة
          </span>
          <h2 className="mt-3 text-3xl font-bold text-navy sm:text-4xl">
            لوحة تحكم واضحة لمول المحل والخدامة
          </h2>
          <p className="mt-3 text-base text-muted">
            شوف الزبناء العائدين، سكاني بطاقات QR بكود PIN، وتبع أداء الحملات من تيليفونك
            أو البيسي ديالك. (المعطيات أسفله نموذج توضيحي فقط لمعاينة الواجهة).
          </p>
        </div>

        <div className="glass-light mt-10 overflow-hidden rounded-[32px] p-2 shadow-[0_28px_70px_-24px_rgba(23,36,59,0.24)]">
          <div className="overflow-hidden rounded-[24px] border border-line bg-canvas/90">
          {/* Top app bar */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line bg-navy px-5 py-4 text-white">
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-1.5" aria-hidden="true">
                <span className="h-2.5 w-2.5 rounded-full bg-orange" />
                <span className="h-2.5 w-2.5 rounded-full bg-white/30" />
                <span className="h-2.5 w-2.5 rounded-full bg-white/15" />
              </div>
              <span className="text-sm font-bold">لوحة لمسة كارد · مقهى دار القهوة</span>
              <span className="rounded-full bg-white/10 px-2.5 py-0.5 text-[11px] text-white/80">
                معاينة تجريبية
              </span>
            </div>

            <div
              className="flex flex-wrap gap-1.5"
              role="tablist"
              aria-label="أقسام معاينة لوحة التحكم"
            >
              {(
                [
                  { id: "overview", label: "نظرة عامة", icon: BarChart3 },
                  { id: "scanner", label: "سكانير QR", icon: QrCode },
                  { id: "crm", label: "قاعدة الزبناء CRM", icon: Users },
                ] as const
              ).map((item) => {
                const Icon = item.icon;
                const active = tab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setTab(item.id)}
                    className={`inline-flex min-h-9 cursor-pointer items-center gap-1.5 rounded-xl px-3.5 text-xs font-bold transition-colors ${
                      active
                        ? "bg-orange text-white"
                        : "bg-white/10 text-white/80 hover:bg-white/15"
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5" />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Content area */}
          <div className="p-5 sm:p-7">
            {tab === "overview" ? (
              <div className="space-y-6">
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                  {[
                    { label: "مجموع الزبناء المسجلين", value: "348", hint: "نموذج عرض" },
                    { label: "نسبة الزبناء العائدين", value: "42%", hint: "زيارتان أو أكثر" },
                    { label: "الزيارات هذا الشهر", value: "614", hint: "عبر QR Scanner" },
                    { label: "الهدايا المستبدلة", value: "57", hint: "مؤكدة بـ PIN" },
                  ].map((kpi) => (
                    <div
                      key={kpi.label}
                      className="rounded-2xl border border-line bg-surface p-4"
                    >
                      <p className="text-xs font-medium text-muted">{kpi.label}</p>
                      <p className="font-num mt-2 text-2xl font-bold text-navy">
                        {kpi.value}
                      </p>
                      <p className="mt-1 text-[11px] text-success">{kpi.hint}</p>
                    </div>
                  ))}
                </div>

                {/* Activity bar chart visual */}
                <div className="rounded-2xl border border-line bg-surface p-5">
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-bold text-navy">
                      نشاط الزيارات الأسبوعي (نموذج واجهة)
                    </h3>
                    <span className="text-xs text-muted">الطوابع المضافة يومياً</span>
                  </div>
                  <div className="mt-5 grid grid-cols-7 items-end gap-2 sm:gap-4">
                    {[
                      { day: "الإثنين", pct: 48 },
                      { day: "الثلاثاء", pct: 62 },
                      { day: "الأربعاء", pct: 55 },
                      { day: "الخميس", pct: 74 },
                      { day: "الجمعة", pct: 92 },
                      { day: "السبت", pct: 86 },
                      { day: "الأحد", pct: 68 },
                    ].map((bar) => (
                      <div key={bar.day} className="flex flex-col items-center gap-2">
                        <div className="flex h-28 w-full items-end rounded-xl bg-canvas p-1">
                          <div
                            className="w-full rounded-lg bg-navy transition-all"
                            style={{
                              height: `${bar.pct}%`,
                              backgroundColor: bar.pct > 80 ? "#F47A38" : "#17243B",
                            }}
                          />
                        </div>
                        <span className="text-[11px] font-medium text-muted">
                          {bar.day}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            ) : null}

            {tab === "scanner" ? (
              <div className="grid gap-6 md:grid-cols-2">
                <div className="flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-navy/20 bg-navy p-8 text-center text-white">
                  <ScanLine className="h-12 w-12 text-orange" />
                  <p className="mt-3 text-base font-bold">واجهة سكانير الكاميرا السريع</p>
                  <p className="mt-1 text-xs text-white/75">
                    كيخدم مباشرة من متصفح الهاتف أو الطابليت عند لاكيـس بلا جهاز إضافي.
                  </p>
                </div>

                <div className="flex flex-col justify-between rounded-2xl border border-line bg-surface p-5">
                  <div>
                    <div className="flex items-center justify-between">
                      <span className="rounded-full bg-success/10 px-2.5 py-1 text-xs font-bold text-success">
                        تم التعرف على البطاقة
                      </span>
                      <span className="inline-flex items-center gap-1 text-xs text-muted">
                        <Lock className="h-3.5 w-3.5" />
                        PIN الموظف مفعل
                      </span>
                    </div>
                    <h4 className="mt-4 text-lg font-bold text-navy">أمين بنعلي</h4>
                    <p className="mt-1 text-xs text-muted">
                      الرصيد الحالي: <strong className="font-num text-navy">7 / 8</strong>{" "}
                      طوابع · آخر زيارة قبل 3 أيام
                    </p>
                  </div>

                  <div className="mt-5 grid grid-cols-2 gap-3">
                    <div className="flex items-center justify-center gap-1.5 rounded-xl bg-orange px-4 py-3 text-xs font-bold text-white">
                      <Check className="h-4 w-4" />
                      <span>إضافة طابع (+1)</span>
                    </div>
                    <div className="flex items-center justify-center gap-1.5 rounded-xl border border-line bg-canvas px-4 py-3 text-xs font-bold text-navy">
                      <ShieldCheck className="h-4 w-4 text-success" />
                      <span>صرف الهدية</span>
                    </div>
                  </div>
                </div>
              </div>
            ) : null}

            {tab === "crm" ? (
              <div className="overflow-x-auto rounded-2xl border border-line bg-surface">
                <table className="w-full min-w-[560px] text-start text-sm">
                  <thead className="border-b border-line bg-canvas text-xs text-muted">
                    <tr>
                      <th className="px-4 py-3 text-start font-semibold">الزبون</th>
                      <th className="px-4 py-3 text-start font-semibold">الهاتف</th>
                      <th className="px-4 py-3 text-start font-semibold">الزيارات</th>
                      <th className="px-4 py-3 text-start font-semibold">الرصيد</th>
                      <th className="px-4 py-3 text-start font-semibold">التصنيف</th>
                      <th className="px-4 py-3 text-start font-semibold">موافقة التسويق</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-line">
                    {SAMPLE_CUSTOMERS.map((cust) => (
                      <tr key={cust.name}>
                        <td className="px-4 py-3.5 font-bold text-navy">{cust.name}</td>
                        <td className="font-num px-4 py-3.5 text-xs text-muted">
                          {cust.phone}
                        </td>
                        <td className="font-num px-4 py-3.5 font-semibold text-navy">
                          {cust.visits}
                        </td>
                        <td className="px-4 py-3.5 text-xs font-medium text-navy">
                          {cust.balance}
                        </td>
                        <td className="px-4 py-3.5">
                          <span className="rounded-full bg-cream px-2.5 py-1 text-xs font-semibold text-navy">
                            {cust.status}
                          </span>
                        </td>
                        <td className="px-4 py-3.5">
                          <span
                            className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
                              cust.consent === "موافق"
                                ? "bg-success/10 text-success"
                                : "bg-canvas text-muted"
                            }`}
                          >
                            {cust.consent}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : null}
          </div>
        </div>
        </div>
      </div>
    </section>
  );
}
