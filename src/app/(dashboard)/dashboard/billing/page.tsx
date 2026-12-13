import React from "react";
import { createClient } from "@/lib/supabase/server";
import { requireBusinessContext } from "@/lib/supabase/helpers";
import { getAvailablePaymentProviders } from "@/lib/integrations/payments/adapter";
import { BillingClient } from "@/components/dashboard/BillingClient";

export default async function DashboardBillingPage() {
  const ctx = await requireBusinessContext();
  const supabase = await createClient();

  const [{ data: sub }, { data: invoices }] = await Promise.all([
    supabase
      .from("subscriptions")
      .select("status, billing_cycle, trial_ends_at, current_period_end, plan:subscription_plans(code)")
      .eq("business_id", ctx.business.id)
      .maybeSingle(),
    supabase
      .from("subscription_invoices")
      .select("id, invoice_number, amount_mad, status, created_at")
      .eq("business_id", ctx.business.id)
      .order("created_at", { ascending: false })
      .limit(12),
  ]);

  const planObj = Array.isArray(sub?.plan) ? sub?.plan[0] : sub?.plan;
  const planCode = (planObj as { code?: string } | null)?.code ?? "pro";
  const providers = getAvailablePaymentProviders();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-navy">الاشتراك والفواتير</h1>
        <p className="mt-1 text-sm text-muted">
          تحكم فباقة محلك، غير بين الأداء الشهري والسنوي، وتابع سجل الفواتير.
        </p>
      </div>

      <BillingClient
        businessId={ctx.business.id}
        currentPlanCode={planCode}
        currentStatus={sub?.status ?? "trialing"}
        currentCycle={(sub?.billing_cycle as "monthly" | "yearly") ?? "monthly"}
      />

      {/* Payment Providers Readiness */}
      <div className="rounded-3xl border border-line bg-surface p-6">
        <h2 className="text-base font-bold text-navy">وسائل الأداء المدعومة (المغرب والدولي)</h2>
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          {providers.map((p) => (
            <div key={p.code} className="rounded-2xl border border-line bg-canvas p-4 text-xs">
              <div className="flex items-center justify-between gap-2">
                <span className="font-bold text-navy">{p.label}</span>
                <span
                  className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                    p.configured ? "bg-success/15 text-success" : "bg-surface text-muted"
                  }`}
                >
                  {p.configured ? "مفعّل" : "جاهز للربط"}
                </span>
              </div>
              <p className="mt-1.5 text-muted">{p.description}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Invoices Table */}
      <div className="rounded-3xl border border-line bg-surface p-6">
        <h2 className="text-base font-bold text-navy">سجل الفواتير</h2>
        {!invoices || invoices.length === 0 ? (
          <p className="mt-3 text-xs text-muted">لا توجد فواتير صادرة بعد (فترة تجربة مجانية).</p>
        ) : (
          <div className="mt-4 overflow-x-auto">
            <table className="w-full min-w-[460px] text-start text-xs">
              <thead className="border-b border-line text-muted">
                <tr>
                  <th className="pb-2 text-start font-semibold">رقم الفاتورة</th>
                  <th className="pb-2 text-start font-semibold">المبلغ</th>
                  <th className="pb-2 text-start font-semibold">الحالة</th>
                  <th className="pb-2 text-start font-semibold">التاريخ</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {invoices.map((inv) => (
                  <tr key={inv.id}>
                    <td className="font-num py-2.5 font-bold text-navy">{inv.invoice_number}</td>
                    <td className="font-num py-2.5 text-navy">{Number(inv.amount_mad).toFixed(2)} MAD</td>
                    <td className="py-2.5">
                      <span className="rounded-full bg-cream px-2.5 py-0.5 font-bold text-orange">
                        {inv.status}
                      </span>
                    </td>
                    <td className="font-num py-2.5 text-muted">
                      {new Date(inv.created_at).toLocaleDateString("fr-MA")}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
