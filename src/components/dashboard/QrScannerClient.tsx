"use client";

import React, { useEffect, useRef, useState } from "react";
import { Camera, CheckCircle2, Gift, Loader2, Lock, Plus, Search, StopCircle } from "lucide-react";
import { createClient } from "@/lib/supabase/client";

interface ScannedCardData {
  card: {
    id: string;
    public_token: string;
    current_stamps: number;
    tier: string;
  };
  program: {
    type: "stamps" | "points" | "cashback";
    name: string;
    config: Record<string, number | string>;
  };
  customer: {
    full_name: string;
    total_visits: number;
  };
  points: { balance: number };
  cashback: { balance_mad: number };
}

export function QrScannerClient({ businessId }: { businessId: string }) {
  const [cameraActive, setCameraActive] = useState(false);
  const [tokenInput, setTokenInput] = useState("");
  const [staffPin, setStaffPin] = useState("");
  const [purchaseAmount, setPurchaseAmount] = useState("50");
  const [redeemAmount, setRedeemAmount] = useState("20");

  const [cardData, setCardData] = useState<ScannedCardData | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const scannerRef = useRef<{ stop: () => Promise<void>; clear: () => void } | null>(null);

  useEffect(() => {
    return () => {
      if (scannerRef.current) {
        scannerRef.current.stop().catch(() => undefined);
      }
    };
  }, []);

  async function lookupCard(token: string) {
    const clean = token.trim().split("/card/").pop()?.trim() ?? "";
    if (!clean) return;
    setError(null);
    setSuccessMsg(null);
    setBusy(true);
    try {
      const supabase = createClient();
      const { data, error: rpcErr } = await supabase.rpc("get_public_loyalty_card", {
        p_public_token: clean,
      });
      if (rpcErr || !data) {
        setError("البطاقة غير موجودة. تأكد من مسح QR ديال الزبون.");
        setCardData(null);
      } else {
        setCardData(data as ScannedCardData);
        setTokenInput(clean);
      }
    } finally {
      setBusy(false);
    }
  }

  async function startCamera() {
    setError(null);
    try {
      const { Html5Qrcode } = await import("html5-qrcode");
      const html5Qr = new Html5Qrcode("lamsa-qr-reader");
      scannerRef.current = html5Qr;
      setCameraActive(true);
      await html5Qr.start(
        { facingMode: "environment" },
        { fps: 10, qrbox: { width: 220, height: 220 } },
        (decodedText) => {
          html5Qr.stop().catch(() => undefined);
          setCameraActive(false);
          void lookupCard(decodedText);
        },
        () => {
          // ignore continuous scan misses
        }
      );
    } catch {
      setCameraActive(false);
      setError("تعذر فتح الكاميرا (تأكد من منح إذن الكاميرا أو استعمل الإدخال اليدوي للرمز).");
    }
  }

  async function stopCamera() {
    if (scannerRef.current) {
      await scannerRef.current.stop().catch(() => undefined);
      scannerRef.current = null;
    }
    setCameraActive(false);
  }

  async function processAction(
    action: "stamp_add" | "points_earn" | "cashback_earn" | "reward_redeem"
  ) {
    if (!cardData) return;
    if (!/^[0-9]{4,6}$/.test(staffPin)) {
      setError("دخل كود PIN ديال الموظف (4 إلى 6 أرقام) قبل تأكيد العملية.");
      return;
    }

    setError(null);
    setSuccessMsg(null);
    setBusy(true);
    try {
      const supabase = createClient();
      const idempotencyKey =
        typeof crypto !== "undefined" && crypto.randomUUID
          ? crypto.randomUUID()
          : `${Date.now()}-${Math.random()}`;

      const { data, error: rpcErr } = await supabase.rpc("staff_process_loyalty_action", {
        p_business_id: businessId,
        p_card_token: cardData.card.public_token,
        p_staff_pin: staffPin.trim(),
        p_action: action,
        p_idempotency_key: idempotencyKey,
        p_purchase_amount_mad: Number(purchaseAmount) || 0,
        p_redeem_amount_mad: Number(redeemAmount) || 0,
      });

      if (rpcErr) {
        setError(rpcErr.message);
        setBusy(false);
        return;
      }

      const res = data as { card?: ScannedCardData } | null;
      if (res?.card) {
        setCardData(res.card);
      }
      setSuccessMsg("تم تنفيذ العملية بنجاح وحفظها فالسيرفر!");
    } catch {
      setError("وقع مشكل غير متوقع أثناء تنفيذ العملية.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="grid gap-6 lg:grid-cols-12">
      {/* Scanner & Manual Lookup */}
      <div className="space-y-4 rounded-3xl border border-line bg-surface p-6 lg:col-span-6">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-bold text-navy">1. مسح بطاقة الزبون</h2>
          {cameraActive ? (
            <button
              type="button"
              onClick={stopCamera}
              className="inline-flex min-h-9 cursor-pointer items-center gap-1.5 rounded-full bg-red-600 px-3.5 text-xs font-bold text-white"
            >
              <StopCircle className="h-4 w-4" />
              <span>إيقاف الكاميرا</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={startCamera}
              className="inline-flex min-h-9 cursor-pointer items-center gap-1.5 rounded-full bg-navy px-4 text-xs font-bold text-white hover:bg-navy-light"
            >
              <Camera className="h-4 w-4 text-orange" />
              <span>افتح كاميرا QR</span>
            </button>
          )}
        </div>

        <div
          id="lamsa-qr-reader"
          className={`overflow-hidden rounded-2xl border border-dashed border-line bg-canvas ${
            cameraActive ? "min-h-[260px]" : "flex min-h-[140px] items-center justify-center p-6 text-center text-xs text-muted"
          }`}
        >
          {!cameraActive ? "اضغط على (افتح كاميرا QR) لمسح بطاقة الزبون أو لصق رمز البطاقة أسفله." : null}
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            void lookupCard(tokenInput);
          }}
          className="flex gap-2"
        >
          <input
            type="text"
            dir="ltr"
            value={tokenInput}
            onChange={(e) => setTokenInput(e.target.value)}
            placeholder="لصق رمز البطاقة (public_token) أو رابط /card/..."
            className="font-num min-h-11 flex-1 rounded-xl border border-line bg-canvas px-3.5 text-xs text-navy focus:border-orange focus:bg-surface"
          />
          <button
            type="submit"
            disabled={busy}
            className="inline-flex min-h-11 shrink-0 cursor-pointer items-center gap-1.5 rounded-xl bg-orange px-4 text-xs font-bold text-white hover:bg-orange-hover"
          >
            <Search className="h-4 w-4" />
            <span>بحث</span>
          </button>
        </form>
      </div>

      {/* Action Terminal */}
      <div className="space-y-4 rounded-3xl border border-line bg-surface p-6 lg:col-span-6">
        <h2 className="text-base font-bold text-navy">2. تأكيد العملية بكود PIN</h2>

        {error ? (
          <div className="rounded-2xl border border-red-200 bg-red-50 p-3.5 text-xs font-semibold text-red-700">
            {error}
          </div>
        ) : null}

        {successMsg ? (
          <div className="flex items-center gap-2 rounded-2xl border border-success/30 bg-success/10 p-3.5 text-xs font-bold text-success">
            <CheckCircle2 className="h-4 w-4 shrink-0" />
            <span>{successMsg}</span>
          </div>
        ) : null}

        <div>
          <label htmlFor="staff-pin" className="mb-1.5 flex items-center gap-1.5 text-xs font-bold text-navy">
            <Lock className="h-3.5 w-3.5 text-orange" />
            <span>كود PIN الخاص بالموظف *</span>
          </label>
          <input
            id="staff-pin"
            type="password"
            inputMode="numeric"
            maxLength={6}
            value={staffPin}
            onChange={(e) => setStaffPin(e.target.value.replace(/[^0-9]/g, ""))}
            placeholder="••••"
            className="font-num min-h-11 w-full rounded-xl border border-line bg-canvas px-3.5 text-sm text-navy focus:border-orange focus:bg-surface"
          />
        </div>

        {cardData ? (
          <div className="space-y-4 rounded-2xl border border-line bg-cream/60 p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-muted">الزبون</p>
                <p className="text-base font-bold text-navy">{cardData.customer.full_name}</p>
              </div>
              <div className="text-end">
                <p className="text-xs text-muted">الرصيد الحالي</p>
                <p className="font-num text-lg font-bold text-orange">
                  {cardData.program.type === "stamps"
                    ? `${cardData.card.current_stamps} / ${cardData.program.config?.stamps_target ?? 8} طابع`
                    : cardData.program.type === "points"
                      ? `${cardData.points.balance} نقطة`
                      : `${Number(cardData.cashback.balance_mad).toFixed(2)} MAD`}
                </p>
              </div>
            </div>

            {cardData.program.type !== "stamps" ? (
              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-[11px] font-bold text-navy">
                    مبلغ الشراء (درهم)
                  </label>
                  <input
                    type="number"
                    min={1}
                    value={purchaseAmount}
                    onChange={(e) => setPurchaseAmount(e.target.value)}
                    className="font-num min-h-10 w-full rounded-xl border border-line bg-surface px-3 text-sm text-navy"
                  />
                </div>
                {cardData.program.type === "cashback" ? (
                  <div>
                    <label className="mb-1 block text-[11px] font-bold text-navy">
                      مبلغ الصرف من الكاشباك (درهم)
                    </label>
                    <input
                      type="number"
                      min={1}
                      value={redeemAmount}
                      onChange={(e) => setRedeemAmount(e.target.value)}
                      className="font-num min-h-10 w-full rounded-xl border border-line bg-surface px-3 text-sm text-navy"
                    />
                  </div>
                ) : null}
              </div>
            ) : null}

            <div className="grid grid-cols-2 gap-3 pt-1">
              <button
                type="button"
                disabled={busy}
                onClick={() =>
                  processAction(
                    cardData.program.type === "stamps"
                      ? "stamp_add"
                      : cardData.program.type === "points"
                        ? "points_earn"
                        : "cashback_earn"
                  )
                }
                className="inline-flex min-h-11 cursor-pointer items-center justify-center gap-1.5 rounded-full bg-orange px-4 text-xs font-bold text-white hover:bg-orange-hover disabled:opacity-55"
              >
                {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />}
                <span>
                  {cardData.program.type === "stamps"
                    ? "إضافة طابع (+1)"
                    : cardData.program.type === "points"
                      ? "إضافة نقاط"
                      : "إضافة كاشباك"}
                </span>
              </button>

              <button
                type="button"
                disabled={busy}
                onClick={() => processAction("reward_redeem")}
                className="inline-flex min-h-11 cursor-pointer items-center justify-center gap-1.5 rounded-full bg-navy px-4 text-xs font-bold text-white hover:bg-navy-light disabled:opacity-55"
              >
                <Gift className="h-4 w-4 text-orange" />
                <span>صرف الهدية</span>
              </button>
            </div>
          </div>
        ) : (
          <div className="rounded-2xl border border-dashed border-line bg-canvas p-6 text-center text-xs text-muted">
            امسح بطاقة الزبون أولاً باش تطلع ليك أزرار إضافة الطابع أو النقاط أو صرف الهدية.
          </div>
        )}
      </div>
    </div>
  );
}
