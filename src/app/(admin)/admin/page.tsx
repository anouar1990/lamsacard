import React from "react";
import Link from "next/link";
import {
  Activity,
  Building2,
  CreditCard,
  ShieldAlert,
  TrendingUp,
  Users,
} from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { requireSuperAdmin } from "@/lib/supabase/admin-guard";
import { LamsaLogo } from "@/components/brand/LamsaLogo";
import {
  AdminBusinessesClient,
  type AdminTenantRow,
} from "@/components/admin/AdminBusinessesClient";

interface PlatformOverview {
  kpis: {
    total_businesses: number;
    active_subscriptions: number;
    trial_subscriptions: number;
    mrr_mad: number;
    total_customers: number;
    total_transactions: number;
  };
  businesses: AdminTenantRow[];
  recent_audits: Array<{
    id: string;
    actor_role: string | null;
    action: string;
    entity_type: string;
    created_at: string;
  }>;
}

export default async function SuperAdminPage() {
  const admin = await requireSuperAdmin();
  const supabase = await createClient();

  const { data } = await supabase.rpc("admin_get_platform_overview");
  const overview = (data as PlatformOverview | null) ?? {
    kpis: {
      total_businesses: 0,
      active_subscriptions: 0,
      trial_subscriptions: 0,
      mrr_mad: 0,
      total_customers: 0,
      total_transactions: 0,
    },
    businesses: [],
    recent_audits: [],
  };

  return (
    <div className="min-h-screen bg-canvas">
      <header className="border-b border-line bg-navy text-white">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <LamsaLogo variant="light" size="sm" showSubtitle={false} />
            <span className="rounded-full bg-orange px-2.5 py-0.5 text-[11px] font-bold text-white">
              SUPER ADMIN
            </span>
          </div>
          <div className="flex items-center gap-3 text-xs">
            <span className="font-num hidden text-white/75 sm:inline">{admin.email}</span>
            <Link
              href="/dashboard"
              className="rounded-full border border-white/20 px-3.5 py-1.5 font-bold text-white hover:bg-white/10"
            >
              لوحة المحل
            </Link>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl space-y-8 px-4 py-8 sm:px-6 lg:px-8">
        <div>
          <h1 className="text-2xl font-bold text-navy">لوحة إدارة منصة لمسة كارد</h1>
          <p className="mt-1 text-sm text-muted">
            نظرة مركزية معزولة على المحلات المسجلة، الاشتراكات، الـ MRR، وسجل الأمان.
          </p>
        </div>

        {/* Platform KPIs */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {[
            { label: "مجموع المحلات", value: String(overview.kpis.total_businesses), icon: Building2 },
            { label: "اشتراكات مدفوعة", value: String(overview.kpis.active_subscriptions), icon: CreditCard },
            { label: "MRR الشهري", value: `${Number(overview.kpis.mrr_mad).toFixed(0)} MAD`, icon: TrendingUp },
            { label: "مجموع الزبناء", value: String(overview.kpis.total_customers), icon: Users },
            { label: "عمليات الوفاء", value: String(overview.kpis.total_transactions), icon: Activity },
          ].map((kpi) => {
            const Icon = kpi.icon;
            return (
              <div key={kpi.label} className="rounded-3xl border border-line bg-surface p-5">
                <div className="flex items-center justify-between">
                  <p className="text-xs text-muted">{kpi.label}</p>
                  <Icon className="h-4 w-4 text-orange" />
                </div>
                <p className="font-num mt-2 text-2xl font-bold text-navy">{kpi.value}</p>
              </div>
            );
          })}
        </div>

        {/* Tenants Management */}
        <section className="space-y-3">
          <h2 className="text-lg font-bold text-navy">إدارة المحلات والاشتراكات</h2>
          <AdminBusinessesClient initialBusinesses={overview.businesses} />
        </section>

        {/* Platform Security & Fraud Audit Log */}
        <section className="rounded-3xl border border-line bg-surface p-6">
          <div className="flex items-center gap-2">
            <ShieldAlert className="h-5 w-5 text-orange" />
            <h2 className="text-base font-bold text-navy">سجل الأمان ومراقبة المنصة (Audit Logs)</h2>
          </div>

          <div className="mt-4 overflow-x-auto">
            <table className="w-full min-w-[480px] text-start text-xs">
              <thead className="border-b border-line text-muted">
                <tr>
                  <th className="pb-2 text-start font-semibold">العملية</th>
                  <th className="pb-2 text-start font-semibold">الدور</th>
                  <th className="pb-2 text-start font-semibold">الكيان</th>
                  <th className="pb-2 text-start font-semibold">التاريخ</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {overview.recent_audits.map((log) => (
                  <tr key={log.id}>
                    <td className="font-num py-2.5 font-bold text-navy">{log.action}</td>
                    <td className="py-2.5 text-muted">{log.actor_role ?? "-"}</td>
                    <td className="font-num py-2.5 text-muted">{log.entity_type}</td>
                    <td className="font-num py-2.5 text-muted">
                      {new Date(log.created_at).toLocaleString("fr-MA")}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </main>
    </div>
  );
}
