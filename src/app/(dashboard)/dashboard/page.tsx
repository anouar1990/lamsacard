import React from "react";
import Link from "next/link";
import { Award, Gift, QrCode, Repeat, Users } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { requireBusinessContext } from "@/lib/supabase/helpers";

export default async function DashboardOverviewPage() {
  const ctx = await requireBusinessContext();
  const supabase = await createClient();
  const businessId = ctx.business.id;

  const [
    { data: customers },
    { count: redemptionsCount },
    { data: recentTx },
  ] = await Promise.all([
    supabase
      .from("customers")
      .select("id, total_visits, created_at")
      .eq("business_id", businessId),
    supabase
      .from("reward_redemptions")
      .select("id", { count: "exact", head: true })
      .eq("business_id", businessId),
    supabase
      .from("loyalty_transactions")
      .select("id, type, delta_stamps, delta_points, delta_cashback_mad, created_at, customer:customers(full_name)")
      .eq("business_id", businessId)
      .order("created_at", { ascending: false })
      .limit(8),
  ]);

  const list = customers ?? [];
  const totalCustomers = list.length;
  const returningCustomers = list.filter((c) => (c.total_visits ?? 0) >= 2).length;
  const totalVisits = list.reduce((sum, c) => sum + (c.total_visits ?? 0), 0);
  const retentionRate =
    totalCustomers > 0 ? Math.round((returningCustomers / totalCustomers) * 100) : 0;

  return (
    <div className="space-y-6">
      <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-navy">مرحباً فلوحة {ctx.business.name}</h1>
          <p className="mt-1 text-sm text-muted">
            ملخص حي للزبناء، الزيارات، والهدايا المستبدلة فمحلك.
          </p>
        </div>

        <Link
          href="/dashboard/scanner"
          className="inline-flex min-h-11 items-center gap-2 rounded-full bg-orange px-5 text-sm font-bold text-navy shadow-sm hover:bg-orange-hover"
        >
          <QrCode className="h-4 w-4" />
          <span>افتح سكانير QR</span>
        </Link>
      </div>

      {/* KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { label: "مجموع الزبناء", value: String(totalCustomers), icon: Users },
          { label: "الزبناء العائدين", value: `${returningCustomers} (${retentionRate}%)`, icon: Repeat },
          { label: "مجموع الزيارات", value: String(totalVisits), icon: Award },
          { label: "الهدايا المستبدلة", value: String(redemptionsCount ?? 0), icon: Gift },
        ].map((kpi) => {
          const Icon = kpi.icon;
          return (
            <div
              key={kpi.label}
              className="rounded-3xl border border-line bg-surface p-5 shadow-2xs"
            >
              <div className="flex items-center justify-between">
                <p className="text-xs font-semibold text-muted">{kpi.label}</p>
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-navy text-orange">
                  <Icon className="h-4 w-4" />
                </span>
              </div>
              <p className="font-num mt-3 text-2xl font-bold text-navy">{kpi.value}</p>
            </div>
          );
        })}
      </div>

      {/* Recent Activity */}
      <div className="rounded-3xl border border-line bg-surface p-6">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-bold text-navy">آخر عمليات الوفاء</h2>
          <Link href="/dashboard/customers" className="text-xs font-bold text-navy underline decoration-orange decoration-2 underline-offset-4 hover:text-success">
            عرض جميع الزبناء
          </Link>
        </div>

        {!recentTx || recentTx.length === 0 ? (
          <div className="mt-4 rounded-2xl border border-dashed border-line bg-canvas p-8 text-center text-sm text-muted">
            مازال ما تسجلت حتى عملية. شارك رابط التسجيل{" "}
            <Link
              href={`/c/${ctx.business.slug}`}
              className="font-num font-bold text-orange underline"
            >
              /c/{ctx.business.slug}
            </Link>{" "}
            مع أول زبون وجرب السكانير!
          </div>
        ) : (
          <div className="mt-4 overflow-x-auto">
            <table className="w-full min-w-[480px] text-start text-sm">
              <thead className="border-b border-line text-xs text-muted">
                <tr>
                  <th className="pb-2.5 text-start font-semibold">الزبون</th>
                  <th className="pb-2.5 text-start font-semibold">العملية</th>
                  <th className="pb-2.5 text-start font-semibold">التغيير</th>
                  <th className="pb-2.5 text-start font-semibold">التاريخ</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line text-xs">
                {recentTx.map((tx) => {
                  const cust = Array.isArray(tx.customer) ? tx.customer[0] : tx.customer;
                  return (
                    <tr key={tx.id}>
                      <td className="py-3 font-bold text-navy">
                        {(cust as { full_name?: string } | null)?.full_name ?? "زبون"}
                      </td>
                      <td className="py-3 text-muted">{tx.type}</td>
                      <td className="font-num py-3 font-bold text-success">
                        {tx.delta_stamps !== 0
                          ? `${tx.delta_stamps > 0 ? "+" : ""}${tx.delta_stamps} طابع`
                          : tx.delta_points !== 0
                            ? `${tx.delta_points > 0 ? "+" : ""}${tx.delta_points} نقطة`
                            : `${tx.delta_cashback_mad > 0 ? "+" : ""}${tx.delta_cashback_mad} MAD`}
                      </td>
                      <td className="font-num py-3 text-muted">
                        {new Date(tx.created_at).toLocaleDateString("fr-MA")}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
