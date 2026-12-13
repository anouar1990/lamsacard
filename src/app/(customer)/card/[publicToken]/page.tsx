"use client";

import React, { use, useEffect, useState } from "react";
import { Bell, Check, Copy, Loader2, Shield, Wallet } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import {
  LoyaltyCardVisual,
  type CardIconName,
} from "@/components/card-preview/LoyaltyCardVisual";
import { LamsaLogo } from "@/components/brand/LamsaLogo";

interface PublicCardPayload {
  card: {
    id: string;
    public_token: string;
    current_stamps: number;
    lifetime_stamps: number;
    tier: "standard" | "silver" | "gold";
  };
  business: {
    name: string;
    city: string;
    category: string;
    primary_color: string;
    accent_color: string;
  };
  program: {
    type: "stamps" | "points" | "cashback";
    name: string;
    terms_text: string;
    config: Record<string, number | string>;
  };
  customer: {
    full_name: string;
    total_visits: number;
  };
  points: {
    balance: number;
    lifetime_earned: number;
  };
  cashback: {
    balance_mad: number;
  };
  marketing_opt_in: boolean;
  rewards: Array<{
    id: string;
    title: string;
    cost_stamps: number | null;
    cost_points: number | null;
    min_cashback_mad: number | null;
  }>;
  recent_transactions: Array<{
    id: string;
    type: string;
    delta_stamps: number;
    delta_points: number;
    delta_cashback_mad: number;
    created_at: string;
  }>;
}

const TIER_AR = {
  standard: "عضو عادي",
  silver: "المستوى الفضي",
  gold: "المستوى الذهبي",
};

export default function CustomerCardPage({
  params,
}: {
  params: Promise<{ publicToken: string }>;
}) {
  const { publicToken } = use(params);
  const [payload, setPayload] = useState<PublicCardPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState(false);
  const [updatingConsent, setUpdatingConsent] = useState(false);

  useEffect(() => {
    const supabase = createClient();
    supabase
      .rpc("get_public_loyalty_card", { p_public_token: publicToken })
      .then(({ data }) => {
        setPayload((data as PublicCardPayload | null) ?? null);
        setLoading(false);
      });
  }, [publicToken]);

  async function handleToggleMarketing() {
    if (!payload) return;
    setUpdatingConsent(true);
    const nextVal = !payload.marketing_opt_in;
    const supabase = createClient();
    const { error } = await supabase.rpc("update_customer_marketing_consent", {
      p_public_token: publicToken,
      p_granted: nextVal,
    });
    if (!error) {
      setPayload({ ...payload, marketing_opt_in: nextVal });
    }
    setUpdatingConsent(false);
  }

  function handleCopyLink() {
    if (typeof window === "undefined") return;
    navigator.clipboard.writeText(window.location.href);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-canvas">
        <Loader2 className="h-6 w-6 animate-spin text-orange" />
      </div>
    );
  }

  if (!payload) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-canvas px-4 text-center">
        <LamsaLogo variant="dark" size="md" />
        <h1 className="mt-6 text-xl font-bold text-navy">البطاقة غير موجودة</h1>
        <p className="mt-2 text-sm text-muted">تأكد من الرابط المحفوظ أو أعد مسح QR فالمحل.</p>
      </div>
    );
  }

  const iconName = (payload.program.config?.icon as CardIconName) || "gift";
  const stampsTotal = Number(payload.program.config?.stamps_target ?? 8);
  const pointsTarget = Number(payload.program.config?.points_target ?? 100);
  const cashbackPct = Number(payload.program.config?.cashback_percent ?? 5);
  const minRedeem = Number(payload.program.config?.min_redeem_mad ?? 20);

  return (
    <div className="min-h-screen bg-canvas px-4 py-6">
      <div className="mx-auto max-w-md space-y-5">
        <div className="flex items-center justify-between">
          <LamsaLogo variant="dark" size="sm" showSubtitle={false} />
          <button
            type="button"
            onClick={handleCopyLink}
            className="inline-flex min-h-9 cursor-pointer items-center gap-1.5 rounded-full border border-line bg-surface px-3.5 text-xs font-bold text-navy hover:bg-cream"
          >
            {copied ? <Check className="h-3.5 w-3.5 text-success" /> : <Copy className="h-3.5 w-3.5" />}
            <span>{copied ? "تم نسخ الرابط" : "احفظ رابط بطاقتك"}</span>
          </button>
        </div>

        {/* Live Digital Loyalty Card */}
        <LoyaltyCardVisual
          card={{
            id: payload.card.id,
            businessName: payload.business.name,
            city: payload.business.city,
            categoryLabel: payload.program.name,
            customerName: payload.customer.full_name,
            type: payload.program.type,
            icon: iconName,
            primaryColor: payload.business.primary_color || "#17243B",
            accentColor: payload.business.accent_color || "#F47A38",
            qrValue: payload.card.public_token,
            rewardTitle: payload.rewards[0]?.title ?? "هدية مجانية",
            ruleSummary:
              payload.program.type === "stamps"
                ? `${stampsTotal} طوابع = ${payload.rewards[0]?.title ?? "هدية"}`
                : payload.program.type === "points"
                  ? `كل ${payload.program.config?.mad_per_point ?? 10} دراهم = 1 نقطة`
                  : `${cashbackPct}% كاشباك على كل عملية`,
            stampsTotal,
            stampsFilled: payload.card.current_stamps,
            pointsBalance: payload.points.balance,
            pointsTarget,
            tierLabel: TIER_AR[payload.card.tier],
            cashbackBalanceMad: Number(payload.cashback.balance_mad ?? 0),
            cashbackPercent: cashbackPct,
            minRedeemMad: minRedeem,
          }}
        />

        {/* Wallet availability info */}
        <div className="flex items-center justify-between rounded-2xl border border-line bg-surface p-4 text-xs">
          <div className="flex items-center gap-2.5">
            <Wallet className="h-5 w-5 text-orange" />
            <div>
              <p className="font-bold text-navy">Apple Wallet &amp; Google Wallet</p>
              <p className="text-[11px] text-muted">
                بطاقة الويب خدامة مباشرة الآن. التصدير للـ Wallet يتفعل عند ربط شهادات Apple/Google.
              </p>
            </div>
          </div>
        </div>

        {/* Recent transactions */}
        <div className="rounded-3xl border border-line bg-surface p-5">
          <h2 className="text-sm font-bold text-navy">آخر الحركات ({payload.recent_transactions.length})</h2>
          {payload.recent_transactions.length === 0 ? (
            <p className="mt-2 text-xs text-muted">
              مازال ما تسجلت حتى زيارة. وري رمز QR للموظف فزيارتك الجاية!
            </p>
          ) : (
            <ul className="mt-3 divide-y divide-line text-xs">
              {payload.recent_transactions.map((tx) => (
                <li key={tx.id} className="flex items-center justify-between py-2.5">
                  <span className="font-semibold text-navy">
                    {tx.type === "stamp_add"
                      ? "إضافة طابع"
                      : tx.type === "points_earn"
                        ? "اكتساب نقاط"
                        : tx.type === "cashback_earn"
                          ? "رصيد كاشباك"
                          : "استبدال هدية"}
                  </span>
                  <span className="font-num font-bold text-success">
                    {tx.delta_stamps !== 0
                      ? `${tx.delta_stamps > 0 ? "+" : ""}${tx.delta_stamps} طابع`
                      : tx.delta_points !== 0
                        ? `${tx.delta_points > 0 ? "+" : ""}${tx.delta_points} نقطة`
                        : `${tx.delta_cashback_mad > 0 ? "+" : ""}${tx.delta_cashback_mad} MAD`}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Law 09-08 Privacy & Marketing Consent Toggle */}
        <div className="rounded-3xl border border-line bg-surface p-5 text-xs">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-start gap-2">
              <Bell className="mt-0.5 h-4 w-4 text-orange" />
              <div>
                <p className="font-bold text-navy">عروض وتذكيرات WhatsApp</p>
                <p className="text-[11px] text-muted">
                  تقدر تفعل أو توقف الرسائل التسويقية فأي وقت (القانون 09-08).
                </p>
              </div>
            </div>
            <button
              type="button"
              disabled={updatingConsent}
              onClick={handleToggleMarketing}
              className={`min-h-9 shrink-0 cursor-pointer rounded-full px-3.5 text-xs font-bold transition-colors ${
                payload.marketing_opt_in
                  ? "bg-success/15 text-success"
                  : "bg-canvas text-muted"
              }`}
            >
              {payload.marketing_opt_in ? "مفعّلة" : "موقفة"}
            </button>
          </div>

          <div className="mt-4 border-t border-line pt-3 text-[11px] leading-relaxed text-muted">
            <p className="flex items-center gap-1 font-semibold text-navy">
              <Shield className="h-3.5 w-3.5 text-success" />
              <span>شروط البرنامج والخصوصية</span>
            </p>
            <p className="mt-1">{payload.program.terms_text}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
