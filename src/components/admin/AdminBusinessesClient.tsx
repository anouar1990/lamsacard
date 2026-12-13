"use client";

import React, { useState } from "react";
import { CheckCircle2, Loader2 } from "lucide-react";
import { createClient } from "@/lib/supabase/client";

export interface AdminTenantRow {
  id: string;
  name: string;
  slug: string;
  city: string;
  category: string;
  status: string;
  plan_code: string | null;
  subscription_status: string | null;
  customers_count: number;
  transactions_count: number;
  created_at: string;
}

export function AdminBusinessesClient({
  initialBusinesses,
}: {
  initialBusinesses: AdminTenantRow[];
}) {
  const [rows, setRows] = useState<AdminTenantRow[]>(initialBusinesses);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  async function handleUpdate(
    biz: AdminTenantRow,
    nextPlan: string,
    nextSubStatus: string,
    nextBizStatus: string
  ) {
    setBusyId(biz.id);
    setToast(null);
    try {
      const supabase = createClient();
      const { error } = await supabase.rpc("admin_update_business_subscription", {
        p_business_id: biz.id,
        p_plan_code: nextPlan,
        p_subscription_status: nextSubStatus,
        p_business_status: nextBizStatus,
      });

      if (!error) {
        setRows((prev) =>
          prev.map((r) =>
            r.id === biz.id
              ? {
                  ...r,
                  plan_code: nextPlan,
                  subscription_status: nextSubStatus,
                  status: nextBizStatus,
                }
              : r
          )
        );
        setToast(`تم تحديث اشتراك "${biz.name}" بنجاح.`);
      }
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="space-y-4">
      {toast ? (
        <div className="flex items-center gap-2 rounded-2xl border border-success/30 bg-success/10 px-4 py-3 text-xs font-bold text-success">
          <CheckCircle2 className="h-4 w-4" />
          <span>{toast}</span>
        </div>
      ) : null}

      <div className="overflow-x-auto rounded-3xl border border-line bg-surface">
        <table className="w-full min-w-[780px] text-start text-xs">
          <thead className="border-b border-line bg-canvas text-muted">
            <tr>
              <th className="px-4 py-3 text-start font-semibold">المحل</th>
              <th className="px-4 py-3 text-start font-semibold">المدينة</th>
              <th className="px-4 py-3 text-start font-semibold">الزبناء / العمليات</th>
              <th className="px-4 py-3 text-start font-semibold">الباقة</th>
              <th className="px-4 py-3 text-start font-semibold">حالة الاشتراك</th>
              <th className="px-4 py-3 text-start font-semibold">إجراءات سريعة</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {rows.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-4 py-8 text-center text-muted">
                  لا توجد محلات مسجلة بعد.
                </td>
              </tr>
            ) : (
              rows.map((biz) => {
                const isBusy = busyId === biz.id;
                return (
                  <tr key={biz.id}>
                    <td className="px-4 py-3.5">
                      <p className="font-bold text-navy">{biz.name}</p>
                      <p className="font-num text-[11px] text-muted">/c/{biz.slug}</p>
                    </td>
                    <td className="px-4 py-3.5 text-muted">{biz.city}</td>
                    <td className="font-num px-4 py-3.5 font-semibold text-navy">
                      {biz.customers_count} زبون · {biz.transactions_count} عملية
                    </td>
                    <td className="font-num px-4 py-3.5 font-bold uppercase text-navy">
                      {biz.plan_code ?? "starter"}
                    </td>
                    <td className="px-4 py-3.5">
                      <span
                        className={`rounded-full px-2.5 py-0.5 font-bold ${
                          biz.subscription_status === "active"
                            ? "bg-success/15 text-success"
                            : "bg-cream text-orange"
                        }`}
                      >
                        {biz.subscription_status ?? "trialing"}
                      </span>
                    </td>
                    <td className="px-4 py-3.5">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() =>
                            handleUpdate(biz, biz.plan_code ?? "pro", "active", "active")
                          }
                          className="inline-flex min-h-8 cursor-pointer items-center gap-1 rounded-full bg-success px-3 text-[11px] font-bold text-white hover:opacity-90 disabled:opacity-50"
                        >
                          {isBusy ? <Loader2 className="h-3 w-3 animate-spin" /> : null}
                          <span>تفعيل مدفوع</span>
                        </button>
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() =>
                            handleUpdate(biz, "business", "active", "active")
                          }
                          className="min-h-8 cursor-pointer rounded-full bg-navy px-3 text-[11px] font-bold text-white hover:bg-navy-light disabled:opacity-50"
                        >
                          ترقية BUSINESS
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
