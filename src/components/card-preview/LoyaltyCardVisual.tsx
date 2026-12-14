"use client";

import React from "react";
import { QRCodeSVG } from "qrcode.react";
import {
  Car,
  Check,
  Coffee,
  Croissant,
  Crown,
  Dumbbell,
  Gift,
  Scissors,
  ShoppingBag,
  Smartphone,
  Sparkles,
  UtensilsCrossed,
  Wallet,
} from "lucide-react";

export type LoyaltyProgramType = "stamps" | "points" | "cashback";

export type CardIconName =
  | "coffee"
  | "scissors"
  | "utensils"
  | "sparkles"
  | "car"
  | "dumbbell"
  | "bag"
  | "croissant"
  | "gift";

export interface LoyaltyCardConfig {
  id: string;
  businessName: string;
  city: string;
  categoryLabel: string;
  customerName: string;
  type: LoyaltyProgramType;
  icon: CardIconName;
  primaryColor: string;
  accentColor: string;
  qrValue: string;
  rewardTitle: string;
  ruleSummary: string;
  // Stamps fields
  stampsTotal?: number;
  stampsFilled?: number;
  // Points fields
  pointsBalance?: number;
  pointsTarget?: number;
  tierLabel?: string;
  // Cashback fields
  cashbackBalanceMad?: number;
  cashbackPercent?: number;
  minRedeemMad?: number;
}

const ICON_MAP: Record<CardIconName, React.ComponentType<{ className?: string }>> = {
  coffee: Coffee,
  scissors: Scissors,
  utensils: UtensilsCrossed,
  sparkles: Sparkles,
  car: Car,
  dumbbell: Dumbbell,
  bag: ShoppingBag,
  croissant: Croissant,
  gift: Gift,
};

interface LoyaltyCardVisualProps {
  card: LoyaltyCardConfig;
  compact?: boolean;
  showWalletNote?: boolean;
  className?: string;
}

export function LoyaltyCardVisual({
  card,
  compact = false,
  showWalletNote = true,
  className = "",
}: LoyaltyCardVisualProps) {
  const Icon = ICON_MAP[card.icon] ?? Gift;

  const stampsTotal = card.stampsTotal ?? 8;
  const stampsFilled = Math.min(card.stampsFilled ?? 5, stampsTotal);
  const stampsRemaining = Math.max(stampsTotal - stampsFilled, 0);

  const pointsBalance = card.pointsBalance ?? 420;
  const pointsTarget = card.pointsTarget ?? 500;
  const pointsPercent = Math.min(Math.round((pointsBalance / pointsTarget) * 100), 100);

  const cashbackBalance = card.cashbackBalanceMad ?? 45;
  const cashbackPercent = card.cashbackPercent ?? 5;
  const minRedeemMad = card.minRedeemMad ?? 20;

  return (
    <div
      className={`overflow-hidden rounded-[26px] border border-line bg-surface shadow-[0_20px_50px_-24px_rgba(11,11,13,0.3)] ${className}`}
    >
      {/* Top branded pass header */}
      <div
        className={`${compact ? "p-4" : "p-5"} text-white`}
        style={{ backgroundColor: card.primaryColor }}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <span
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border border-white/15 bg-white/10"
              aria-hidden="true"
            >
              <Icon className="h-5 w-5 text-white" />
            </span>
            <div>
              <p className="text-xs font-medium text-white/75">{card.categoryLabel}</p>
              <h3 className="text-base font-bold leading-snug text-white">
                {card.businessName}
              </h3>
              <p className="text-xs text-white/70">{card.city}</p>
            </div>
          </div>

          <span
            className="inline-flex shrink-0 items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-bold text-[#0B0B0D]"
            style={{ backgroundColor: card.accentColor }}
          >
            {card.type === "stamps"
              ? "طوابع"
              : card.type === "points"
                ? "نقاط"
                : "كاشباك"}
          </span>
        </div>

        {/* Dynamic body inside pass */}
        <div className="mt-5">
          {card.type === "stamps" ? (
            <div>
              <div className="mb-2.5 flex items-center justify-between text-xs text-white/85">
                <span>التقدم نحو الهدية</span>
                <span className="font-num font-bold text-white">
                  {stampsFilled} / {stampsTotal}
                </span>
              </div>
              <div
                className={`grid gap-2 ${
                  stampsTotal <= 6
                    ? "grid-cols-6"
                    : stampsTotal <= 8
                      ? "grid-cols-4"
                      : "grid-cols-5"
                }`}
              >
                {Array.from({ length: stampsTotal }).map((_, idx) => {
                  const isFilled = idx < stampsFilled;
                  const isLast = idx === stampsTotal - 1;
                  return (
                    <div
                      key={idx}
                      className={`flex aspect-square items-center justify-center rounded-xl border transition-transform duration-200 ${
                        isFilled
                          ? "border-transparent text-[#0B0B0D] shadow-sm"
                          : "border-dashed border-white/25 bg-white/5 text-white/40"
                      }`}
                      style={
                        isFilled
                          ? { backgroundColor: card.accentColor }
                          : undefined
                      }
                      aria-label={isFilled ? "طابع مكتسب" : "طابع متبقي"}
                    >
                      {isFilled ? (
                        <Check className="h-4 w-4 stroke-[2.5]" />
                      ) : isLast ? (
                        <Gift className="h-4 w-4" />
                      ) : (
                        <Icon className="h-3.5 w-3.5 opacity-60" />
                      )}
                    </div>
                  );
                })}
              </div>
              <div className="mt-3 flex items-center justify-between rounded-xl bg-white/10 px-3 py-2 text-xs">
                <span className="font-medium text-white/90">{card.rewardTitle}</span>
                <span className="text-white/80">
                  {stampsRemaining === 0
                    ? "هديتك واجدة!"
                    : `باقي ${stampsRemaining}`}
                </span>
              </div>
            </div>
          ) : null}

          {card.type === "points" ? (
            <div className="rounded-2xl bg-white/10 p-4">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <p className="text-xs text-white/75">رصيد النقاط الحالي</p>
                  <div className="mt-1 flex items-baseline gap-1.5">
                    <span className="font-num text-3xl font-bold text-white">
                      {pointsBalance}
                    </span>
                    <span className="text-xs text-white/80">نقطة</span>
                  </div>
                </div>
                <span className="inline-flex items-center gap-1 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold text-white">
                  <Crown className="h-3.5 w-3.5" style={{ color: card.accentColor }} />
                  {card.tierLabel ?? "المستوى الذهبي"}
                </span>
              </div>
              <div className="mt-3">
                <div className="mb-1.5 flex items-center justify-between text-[11px] text-white/80">
                  <span>{card.rewardTitle}</span>
                  <span className="font-num">
                    {pointsBalance}/{pointsTarget}
                  </span>
                </div>
                <div className="h-2 w-full overflow-hidden rounded-full bg-white/15">
                  <div
                    className="h-full rounded-full transition-all duration-300"
                    style={{
                      width: `${pointsPercent}%`,
                      backgroundColor: card.accentColor,
                    }}
                  />
                </div>
              </div>
            </div>
          ) : null}

          {card.type === "cashback" ? (
            <div className="rounded-2xl bg-white/10 p-4">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <p className="text-xs text-white/75">رصيد الكاشباك المتوفر</p>
                  <div className="mt-1 flex items-baseline gap-1.5">
                    <span className="font-num text-3xl font-bold text-white">
                      {cashbackBalance.toFixed(2)}
                    </span>
                    <span className="text-xs font-medium text-white/85">درهم</span>
                  </div>
                </div>
                <span
                  className="rounded-xl px-2.5 py-1.5 text-center text-xs font-bold text-[#0B0B0D]"
                  style={{ backgroundColor: card.accentColor }}
                >
                  <span className="font-num">{cashbackPercent}%</span>
                  <span className="block text-[10px] font-semibold text-[#0B0B0D]/80">
                    على كل شراء
                  </span>
                </span>
              </div>
              <div className="mt-3 flex items-center justify-between border-t border-white/15 pt-2.5 text-[11px] text-white/80">
                <span>{card.rewardTitle}</span>
                <span>
                  الحد الأدنى للصرف:{" "}
                  <strong className="font-num text-white">{minRedeemMad} MAD</strong>
                </span>
              </div>
            </div>
          ) : null}
        </div>
      </div>

      {/* Bottom pass details & scannable QR */}
      <div className={`${compact ? "p-4" : "p-5"} bg-surface`}>
        <div className="flex items-center justify-between gap-4">
          <div className="min-w-0 flex-1 space-y-1.5">
            <div>
              <p className="text-[11px] text-muted">اسم الزبون</p>
              <p className="truncate text-sm font-bold text-navy">{card.customerName}</p>
            </div>
            <div>
              <p className="text-[11px] text-muted">قاعدة البرنامج</p>
              <p className="text-xs font-medium text-navy/85">{card.ruleSummary}</p>
            </div>
          </div>

          <div className="flex shrink-0 flex-col items-center rounded-2xl border border-line bg-canvas p-2">
            <QRCodeSVG
              value={card.qrValue}
              size={compact ? 62 : 74}
              bgColor="#F7F7F5"
              fgColor="#0B0B0D"
              level="M"
              title={`رمز QR لبطاقة ${card.businessName}`}
            />
            <span className="font-num mt-1 text-[10px] font-medium text-muted">
              QR PASS
            </span>
          </div>
        </div>

        {showWalletNote ? (
          <div className="mt-4 flex items-center justify-between gap-2 border-t border-line pt-3 text-[11px] text-muted">
            <span className="inline-flex items-center gap-1.5">
              <Smartphone className="h-3.5 w-3.5 text-success" />
              كتخدم فالمتصفح بلا تطبيق
            </span>
            <span className="inline-flex items-center gap-1 text-navy/75">
              <Wallet className="h-3.5 w-3.5 text-orange" />
              Apple &amp; Google Wallet
            </span>
          </div>
        ) : null}
      </div>
    </div>
  );
}
