import React from "react";
import { requireBusinessContext } from "@/lib/supabase/helpers";
import { QrScannerClient } from "@/components/dashboard/QrScannerClient";

export default async function DashboardScannerPage() {
  const ctx = await requireBusinessContext();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-navy">سكانير QR وتأكيد العمليات</h1>
        <p className="mt-1 text-sm text-muted">
          جميع العمليات كتم التحقق منها فالسيرفر مع كود PIN وحماية ضد التكرار والغش.
        </p>
      </div>

      <QrScannerClient businessId={ctx.business.id} />
    </div>
  );
}
