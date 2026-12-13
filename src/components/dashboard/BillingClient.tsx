"use client";

import React, { useState } from "react";
import { Check, CheckCircle2, CreditCard, Loader2 } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { PRICING_PLANS } from "@/data/pricing";

export function BillingClient({
  businessId,
  currentPlanCode,
  currentStatus,
  currentCycle,
}: {
  businessId: string;
  currentPlanCode: string;
  currentStatus: string;
  currentCycle: "monthly" | "yearly";
}) {
  const [cycle, setCycle] = useState<"monthly" | "yearly">(currentCycle);
  const [busyPlan, setBusyPlan] = useState<string | null>(null);
  const [canceling, setCanceling] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function handleSelectPlan(planCode: string) {
    setBusyPlan(planCode);
    setMessage(null);
    setError(null);
    try {
      const supabase = createClient();
      const { data, error: rpcErr } = await supabase.rpc("manage_subscription_plan", {
        p_business_id: businessId,
        p_plan_code: planCode,
        p_billing_cycle: cycle,
      });
      if (rpcErr) {
        setError(rpcErr.message);
      } else {
        const res = data as { invoice_number?: string; amount_mad?: number } | null;
        setMessage(
          `تم تحديث الباقة وإنشاء الفاتورة ${res?.invoice_number ?? ""} بمبلغ ${res?.amount_mad ?? ""} MAD.`
        );
      }
    } finally {
      setBusyPlan(null);
    }
  }

  async function handleCancel() {
    setCanceling(true);
    setMessage(null);
    setError(null);
    try {
      const supabase = createClient();
      const { error: rpcErr } = await supabase.rpc("cancel_business_subscription", {
        p_business_id: businessId,
      });
      if (rpcErr) {
        setError(rpcErr.message);
      } else {
        setMessage("تم تسجيل طلب الإلغاء مع فترة سماح 7 أيام قبل التوقيف.");
      }
    } finally {
      setCanceling(false);
    }
  }

  return (
    <div className="space-y-6">
      {message ? (
        <div className="flex items-center gap-2 rounded-2xl border border-success/30 bg-success/10 p-4 text-xs font-bold text-success">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          <span>{message}</span>
        </div>
      ) : null}

      {error ? (
        <div className="rounded-2xl border border-red-200 bg-red-50 p-4 text-xs font-semibold text-red-700">
          {error}
        </div>
      ) : null}

      <div className="flex flex-wrap items-center justify-between gap-3 rounded-3xl border border-line bg-surface p-5">
        <div>
          <p className="text-xs text-muted">الباقة الحالية</p>
          <p className="mt-1 text-lg font-bold text-navy">
            <span className="font-num uppercase">{currentPlanCode}</span> ·{" "}
            <span className="text-orange">{currentStatus}</span>
          </p>
        </div>

        <div className="inline-flex rounded-full border border-line bg-canvas p-1">
          {(["monthly", "yearly"] as const).map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => setCycle(c)}
              className={`min-h-9 cursor-pointer rounded-full px-4 text-xs font-bold ${
                cycle === c ? "bg-navy text-white" : "text-muted"
              }`}
            >
              {c === "monthly" ? "شهري" : "سنوي (شهرين فابور)"}
            </button>
          ))}
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        {PRICING_PLANS.map((plan) => {
          const isCurrent = plan.code === currentPlanCode;
          const price = cycle === "monthly" ? plan.monthlyPriceMad : plan.yearlyMonthlyEquivalentMad;
          return (
            <div
              key={plan.code}
              className={`flex flex-col justify-between rounded-3xl border p-6 ${
                isCurrent ? "border-orange bg-navy text-white" : "border-line bg-surface text-navy"
              }`}
            >
              <div>
                <h3 className="font-num text-base font-bold">{plan.name}</h3>
                <p className="mt-3 flex items-baseline gap-1.5">
                  <span className="font-num text-3xl font-bold">{price}</span>
                  <span className="text-xs opacity-75">درهم / شهر</span>
                </p>
                <ul className="mt-4 space-y-2 text-xs">
                  {plan.features.slice(0, 4).map((f) => (
                    <li key={f} className="flex items-start gap-2">
                      <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-orange" />
                      <span>{f}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <button
                type="button"
                disabled={busyPlan !== null}
                onClick={() => handleSelectPlan(plan.code)}
                className={`mt-6 inline-flex min-h-11 w-full cursor-pointer items-center justify-center gap-1.5 rounded-full text-xs font-bold ${
                  isCurrent
                    ? "bg-orange text-white hover:bg-orange-hover"
                    : "bg-navy text-white hover:bg-navy-light"
                }`}
              >
                {busyPlan === plan.code ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <CreditCard className="h-3.5 w-3.5" />
                )}
                <span>{isCurrent ? "تحديث الدورة والفاتورة" : `تحويل إلى ${plan.name}`}</span>
              </button>
            </div>
          );
        })}
      </div>

      {currentStatus !== "canceled" && currentStatus !== "grace_period" ? (
        <div className="flex items-center justify-between rounded-2xl border border-line bg-surface p-4 text-xs">
          <span className="text-muted">بغيتي توقف الاشتراك؟ كتبقى عندك فترة سماح 7 أيام.</span>
          <button
            type="button"
            disabled={canceling}
            onClick={handleCancel}
            className="cursor-pointer font-bold text-red-600 hover:underline"
          >
            {canceling ? "جاري الإلغاء..." : "إلغاء الاشتراك"}
          </button>
        </div>
      ) : null}
    </div>
  );
}
