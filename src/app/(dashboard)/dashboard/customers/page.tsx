import React from "react";
import { createClient } from "@/lib/supabase/server";
import { requireBusinessContext } from "@/lib/supabase/helpers";
import {
  CustomersTableClient,
  type CustomerRow,
} from "@/components/dashboard/CustomersTableClient";

export default async function DashboardCustomersPage() {
  const ctx = await requireBusinessContext();
  const supabase = await createClient();

  const [{ data: customers }, { data: consents }] = await Promise.all([
    supabase
      .from("customers")
      .select("id, full_name, phone_e164, total_visits, total_spent_mad, last_visit_at, created_at")
      .eq("business_id", ctx.business.id)
      .order("last_visit_at", { ascending: false }),
    supabase
      .from("customer_consents")
      .select("customer_id, granted")
      .eq("business_id", ctx.business.id)
      .eq("consent_type", "whatsapp_marketing"),
  ]);

  const consentMap = new Map<string, boolean>();
  for (const c of consents ?? []) {
    consentMap.set(c.customer_id, Boolean(c.granted));
  }

  const rows: CustomerRow[] = (customers ?? []).map((c) => ({
    ...c,
    marketing_opt_in: consentMap.get(c.id) ?? false,
  }));

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-navy">قاعدة الزبناء (CRM)</h1>
        <p className="mt-1 text-sm text-muted">
          جميع زبناء {ctx.business.name} معزولين بالكامل مع حالة الموافقة التسويقية وإمكانية التصدير.
        </p>
      </div>

      <CustomersTableClient customers={rows} />
    </div>
  );
}
