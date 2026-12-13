import React from "react";
import Link from "next/link";
import { ExternalLink } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { requireBusinessContext } from "@/lib/supabase/helpers";

const TYPE_AR: Record<string, string> = {
  stamps: "نظام الطوابع",
  points: "نظام النقاط",
  cashback: "نظام الكاشباك",
};

export default async function DashboardProgramsPage() {
  const ctx = await requireBusinessContext();
  const supabase = await createClient();

  const { data: programs } = await supabase
    .from("loyalty_programs")
    .select("id, type, name, is_active, config, created_at, rewards(id, title, cost_stamps, cost_points, min_cashback_mad)")
    .eq("business_id", ctx.business.id)
    .order("created_at", { ascending: false });

  return (
    <div className="space-y-6">
      <div className="flex flex-col items-start justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-navy">برامج الوفاء</h1>
          <p className="mt-1 text-sm text-muted">
            البرامج المفعّلة فمحلك والهدايا المرتبطة بها.
          </p>
        </div>

        <Link
          href={`/c/${ctx.business.slug}`}
          target="_blank"
          className="inline-flex min-h-10 items-center gap-1.5 rounded-full border border-line bg-surface px-4 text-xs font-bold text-navy hover:bg-cream"
        >
          <span>معاينة رابط تسجيل الزبون</span>
          <ExternalLink className="h-3.5 w-3.5 text-orange" />
        </Link>
      </div>

      <div className="grid gap-5 md:grid-cols-2">
        {(programs ?? []).map((prog) => {
          const rewards = Array.isArray(prog.rewards) ? prog.rewards : [];
          return (
            <div
              key={prog.id}
              className="rounded-3xl border border-line bg-surface p-6 shadow-2xs"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="rounded-full bg-cream px-3 py-1 text-xs font-bold text-orange">
                  {TYPE_AR[prog.type] ?? prog.type}
                </span>
                <span
                  className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                    prog.is_active
                      ? "bg-success/10 text-success"
                      : "bg-canvas text-muted"
                  }`}
                >
                  {prog.is_active ? "مفعّل" : "موقف"}
                </span>
              </div>

              <h2 className="mt-4 text-lg font-bold text-navy">{prog.name}</h2>

              <div className="mt-4 rounded-2xl bg-canvas p-4 text-xs">
                <p className="font-bold text-navy">الهدايا المبرمجة:</p>
                {rewards.length === 0 ? (
                  <p className="mt-1 text-muted">لا توجد هدايا مضافة بعد.</p>
                ) : (
                  <ul className="mt-2 space-y-1.5 text-muted">
                    {rewards.map((r: { id: string; title: string; cost_stamps: number | null; cost_points: number | null; min_cashback_mad: number | null }) => (
                      <li key={r.id} className="flex items-center justify-between">
                        <span className="font-semibold text-navy">{r.title}</span>
                        <span className="font-num text-orange">
                          {r.cost_stamps
                            ? `${r.cost_stamps} طوابع`
                            : r.cost_points
                              ? `${r.cost_points} نقطة`
                              : `${r.min_cashback_mad ?? 20} MAD+`}
                        </span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
