import React from "react";
import { ShieldAlert } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { requireBusinessContext } from "@/lib/supabase/helpers";
import { TeamPinClient } from "@/components/dashboard/TeamPinClient";

export default async function DashboardTeamPage() {
  const ctx = await requireBusinessContext();
  const supabase = await createClient();

  const [{ data: members }, { data: logs }] = await Promise.all([
    supabase
      .from("business_members")
      .select("id, role, status, created_at, profile:profiles(full_name)")
      .eq("business_id", ctx.business.id)
      .order("created_at", { ascending: true }),
    supabase
      .from("audit_logs")
      .select("id, actor_role, action, entity_type, created_at")
      .eq("business_id", ctx.business.id)
      .order("created_at", { ascending: false })
      .limit(15),
  ]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-navy">الفريق، أكواد PIN، وسجل الأمان</h1>
        <p className="mt-1 text-sm text-muted">
          تحكم فأكواد PIN ديال الفريق وراقب أي محاولات فاشلة أو عمليات حساسة فـ Audit Log.
        </p>
      </div>

      {/* Team Members */}
      <div className="rounded-3xl border border-line bg-surface p-6">
        <h2 className="text-base font-bold text-navy">أعضاء الفريق ({members?.length ?? 0})</h2>
        <div className="mt-4 space-y-4">
          {(members ?? []).map((m) => {
            const prof = Array.isArray(m.profile) ? m.profile[0] : m.profile;
            return (
              <div
                key={m.id}
                className="rounded-2xl border border-line bg-canvas p-4"
              >
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <p className="text-sm font-bold text-navy">
                      {(prof as { full_name?: string } | null)?.full_name || "عضو الفريق"}
                    </p>
                    <p className="text-xs text-muted">
                      الدور: {m.role === "owner" ? "صاحب المحل" : m.role === "manager" ? "مدير" : "موظف"}
                    </p>
                  </div>
                  <span className="rounded-full bg-success/10 px-2.5 py-0.5 text-xs font-bold text-success">
                    {m.status === "active" ? "نشيط" : m.status}
                  </span>
                </div>

                {ctx.role === "owner" || ctx.role === "manager" ? (
                  <TeamPinClient businessId={ctx.business.id} memberId={m.id} />
                ) : null}
              </div>
            );
          })}
        </div>
      </div>

      {/* Security Audit Log */}
      <div className="rounded-3xl border border-line bg-surface p-6">
        <div className="flex items-center gap-2">
          <ShieldAlert className="h-5 w-5 text-orange" />
          <h2 className="text-base font-bold text-navy">سجل التدقيق ومراقبة الغش (Audit Log)</h2>
        </div>

        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[460px] text-start text-xs">
            <thead className="border-b border-line text-muted">
              <tr>
                <th className="pb-2 text-start font-semibold">العملية</th>
                <th className="pb-2 text-start font-semibold">الدور</th>
                <th className="pb-2 text-start font-semibold">العنصر</th>
                <th className="pb-2 text-start font-semibold">التاريخ</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {(logs ?? []).map((log) => (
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
      </div>
    </div>
  );
}
