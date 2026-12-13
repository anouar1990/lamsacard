import React from "react";
import { BarChart3, CalendarDays, Gift, Repeat, UserPlus } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { requireBusinessContext } from "@/lib/supabase/helpers";

export default async function DashboardReportsPage() {
  const ctx = await requireBusinessContext();
  const supabase = await createClient();

  const now = new Date();
  const sevenDaysAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000).toISOString();
  const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000).toISOString();

  const [{ data: customers }, { data: tx30 }, { data: redemptions30 }] = await Promise.all([
    supabase
      .from("customers")
      .select("id, full_name, total_visits, total_spent_mad, created_at")
      .eq("business_id", ctx.business.id)
      .order("total_visits", { ascending: false }),
    supabase
      .from("loyalty_transactions")
      .select("id, type, purchase_amount_mad, created_at")
      .eq("business_id", ctx.business.id)
      .gte("created_at", thirtyDaysAgo),
    supabase
      .from("reward_redemptions")
      .select("id, redeemed_at")
      .eq("business_id", ctx.business.id)
      .gte("redeemed_at", thirtyDaysAgo),
  ]);

  const allCustomers = customers ?? [];
  const allTx30 = tx30 ?? [];
  const allRedemptions30 = redemptions30 ?? [];

  const new7d = allCustomers.filter((c) => c.created_at >= sevenDaysAgo).length;
  const new30d = allCustomers.filter((c) => c.created_at >= thirtyDaysAgo).length;
  const tx7d = allTx30.filter((t) => t.created_at >= sevenDaysAgo).length;
  const redemptions7d = allRedemptions30.filter((r) => r.redeemed_at >= sevenDaysAgo).length;
  const returningCount = allCustomers.filter((c) => c.total_visits >= 2).length;
  const returningRate =
    allCustomers.length > 0 ? Math.round((returningCount / allCustomers.length) * 100) : 0;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-navy">التقارير الأسبوعية والشهرية</h1>
        <p className="mt-1 text-sm text-muted">
          تحليل مباشر لنمو الزبناء، معدل الرجوع، واستبدال الهدايا فـ {ctx.business.name}.
        </p>
      </div>

      {/* Weekly vs Monthly Comparison */}
      <div className="grid gap-5 md:grid-cols-2">
        <div className="rounded-3xl border border-line bg-surface p-6">
          <div className="flex items-center gap-2 text-sm font-bold text-navy">
            <CalendarDays className="h-4 w-4 text-orange" />
            <span>التقرير الأسبوعي (آخر 7 أيام)</span>
          </div>
          <div className="mt-5 grid grid-cols-3 gap-3">
            <div className="rounded-2xl bg-canvas p-3.5">
              <p className="text-[11px] text-muted">زبناء جدد</p>
              <p className="font-num mt-1 text-xl font-bold text-navy">{new7d}</p>
            </div>
            <div className="rounded-2xl bg-canvas p-3.5">
              <p className="text-[11px] text-muted">عمليات مسح</p>
              <p className="font-num mt-1 text-xl font-bold text-navy">{tx7d}</p>
            </div>
            <div className="rounded-2xl bg-canvas p-3.5">
              <p className="text-[11px] text-muted">هدايا مصروفة</p>
              <p className="font-num mt-1 text-xl font-bold text-success">{redemptions7d}</p>
            </div>
          </div>
        </div>

        <div className="rounded-3xl border border-line bg-surface p-6">
          <div className="flex items-center gap-2 text-sm font-bold text-navy">
            <BarChart3 className="h-4 w-4 text-orange" />
            <span>التقرير الشهري (آخر 30 يوم)</span>
          </div>
          <div className="mt-5 grid grid-cols-3 gap-3">
            <div className="rounded-2xl bg-canvas p-3.5">
              <p className="text-[11px] text-muted">زبناء جدد</p>
              <p className="font-num mt-1 text-xl font-bold text-navy">{new30d}</p>
            </div>
            <div className="rounded-2xl bg-canvas p-3.5">
              <p className="text-[11px] text-muted">عمليات مسح</p>
              <p className="font-num mt-1 text-xl font-bold text-navy">{allTx30.length}</p>
            </div>
            <div className="rounded-2xl bg-canvas p-3.5">
              <p className="text-[11px] text-muted">هدايا مصروفة</p>
              <p className="font-num mt-1 text-xl font-bold text-success">{allRedemptions30.length}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Retention summary */}
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-3xl border border-line bg-surface p-5">
          <UserPlus className="h-5 w-5 text-orange" />
          <p className="mt-3 text-xs text-muted">إجمالي قاعدة الزبناء</p>
          <p className="font-num mt-1 text-2xl font-bold text-navy">{allCustomers.length}</p>
        </div>
        <div className="rounded-3xl border border-line bg-surface p-5">
          <Repeat className="h-5 w-5 text-success" />
          <p className="mt-3 text-xs text-muted">نسبة الزبناء العائدين</p>
          <p className="font-num mt-1 text-2xl font-bold text-navy">{returningRate}%</p>
        </div>
        <div className="rounded-3xl border border-line bg-surface p-5">
          <Gift className="h-5 w-5 text-orange" />
          <p className="mt-3 text-xs text-muted">الهدايا المستبدلة (30 يوم)</p>
          <p className="font-num mt-1 text-2xl font-bold text-navy">{allRedemptions30.length}</p>
        </div>
      </div>

      {/* Top loyal customers */}
      <div className="rounded-3xl border border-line bg-surface p-6">
        <h2 className="text-base font-bold text-navy">أكثر الزبناء وفاءً</h2>
        {allCustomers.length === 0 ? (
          <p className="mt-3 text-xs text-muted">لا توجد بيانات كافية بعد.</p>
        ) : (
          <ul className="mt-4 divide-y divide-line text-xs">
            {allCustomers.slice(0, 8).map((c) => (
              <li key={c.id} className="flex items-center justify-between py-3">
                <span className="font-bold text-navy">{c.full_name}</span>
                <span className="font-num text-muted">
                  {c.total_visits} زيارة · {Number(c.total_spent_mad).toFixed(0)} MAD
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
