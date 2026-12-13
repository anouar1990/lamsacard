import React from "react";
import { createClient } from "@/lib/supabase/server";
import { requireBusinessContext } from "@/lib/supabase/helpers";
import { isWhatsAppCloudConfigured } from "@/lib/integrations/whatsapp/meta-client";
import {
  MarketingClient,
  type ExistingCampaign,
} from "@/components/dashboard/MarketingClient";

export default async function DashboardMarketingPage() {
  const ctx = await requireBusinessContext();
  const supabase = await createClient();

  const [{ data: campaigns }, { count: totalCustomers }, { count: optedInCount }] =
    await Promise.all([
      supabase
        .from("marketing_campaigns")
        .select("id, template_type, name, status, whatsapp_template_name")
        .eq("business_id", ctx.business.id),
      supabase
        .from("customers")
        .select("id", { count: "exact", head: true })
        .eq("business_id", ctx.business.id),
      supabase
        .from("customer_consents")
        .select("id", { count: "exact", head: true })
        .eq("business_id", ctx.business.id)
        .eq("consent_type", "whatsapp_marketing")
        .eq("granted", true),
    ]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-navy">أتمتة التسويق و WhatsApp Business</h1>
        <p className="mt-1 text-sm text-muted">
          فعّل حملات إرجاع الزبناء الأوتوماتيكية عبر منصة WhatsApp Business الرسمية.
        </p>
      </div>

      <MarketingClient
        businessId={ctx.business.id}
        initialCampaigns={(campaigns ?? []) as ExistingCampaign[]}
        optedInCount={optedInCount ?? 0}
        totalCustomers={totalCustomers ?? 0}
        whatsappConfigured={isWhatsAppCloudConfigured()}
      />
    </div>
  );
}
