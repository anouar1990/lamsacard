"use client";

import React, { useState } from "react";
import { CheckCircle2, Info, Loader2, MessageSquare, Power } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { AUTOMATION_TEMPLATES, type AutomationTemplateType } from "@/lib/integrations/whatsapp/meta-client";

export interface ExistingCampaign {
  id: string;
  template_type: string;
  name: string;
  status: string;
  whatsapp_template_name: string | null;
}

export function MarketingClient({
  businessId,
  initialCampaigns,
  optedInCount,
  totalCustomers,
  whatsappConfigured,
}: {
  businessId: string;
  initialCampaigns: ExistingCampaign[];
  optedInCount: number;
  totalCustomers: number;
  whatsappConfigured: boolean;
}) {
  const [campaigns, setCampaigns] = useState<ExistingCampaign[]>(initialCampaigns);
  const [busyType, setBusyType] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  async function toggleTemplate(type: AutomationTemplateType) {
    const def = AUTOMATION_TEMPLATES.find((t) => t.type === type);
    if (!def) return;
    setBusyType(type);
    setFeedback(null);

    try {
      const supabase = createClient();
      const existing = campaigns.find((c) => c.template_type === type);

      if (existing) {
        const nextStatus = existing.status === "active" ? "paused" : "active";
        const { error } = await supabase
          .from("marketing_campaigns")
          .update({ status: nextStatus })
          .eq("id", existing.id);

        if (!error) {
          setCampaigns((prev) =>
            prev.map((c) => (c.id === existing.id ? { ...c, status: nextStatus } : c))
          );
          setFeedback(`تم تحديث حالة "${def.title}" بنجاح.`);
        }
      } else {
        const { data, error } = await supabase
          .from("marketing_campaigns")
          .insert({
            business_id: businessId,
            template_type: def.type,
            name: def.title,
            channel: "whatsapp",
            whatsapp_template_name: def.whatsappTemplateName,
            status: "active",
          })
          .select("id, template_type, name, status, whatsapp_template_name")
          .single();

        if (!error && data) {
          setCampaigns((prev) => [...prev, data as ExistingCampaign]);
          setFeedback(`تم تفعيل قالب "${def.title}" بنجاح.`);
        }
      }
    } finally {
      setBusyType(null);
    }
  }

  return (
    <div className="space-y-6">
      {/* Compliance & WhatsApp API Status Banner */}
      <div className="grid gap-4 md:grid-cols-2">
        <div className="rounded-3xl border border-line bg-surface p-5">
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-2 text-sm font-bold text-navy">
              <MessageSquare className="h-4 w-4 text-success" />
              <span>WhatsApp Business Platform (Meta API)</span>
            </span>
            <span
              className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                whatsappConfigured
                  ? "bg-success/15 text-success"
                  : "bg-cream text-orange"
              }`}
            >
              {whatsappConfigured ? "مربوط ومفعّل" : "بانتظار مفاتيح Meta"}
            </span>
          </div>
          <p className="mt-2 text-xs leading-relaxed text-muted">
            الإرسال يتم حصرياً عبر القوالب الرسمية المعتمدة من Meta Cloud API. التسعيرة
            تخضع لتعريفة Meta الرسمية حسب عدد المحادثات.
          </p>
        </div>

        <div className="rounded-3xl border border-line bg-surface p-5">
          <p className="text-xs font-semibold text-muted">الزبناء الموافقون على التسويق (Law 09-08 Opt-in)</p>
          <p className="font-num mt-2 text-2xl font-bold text-navy">
            {optedInCount} <span className="text-sm font-normal text-muted">/ {totalCustomers}</span>
          </p>
          <p className="mt-1 text-[11px] text-success">
            الحملات كتستهدف فقط الزبناء لي عطاو موافقتهم الصريحة.
          </p>
        </div>
      </div>

      {feedback ? (
        <div className="flex items-center gap-2 rounded-2xl border border-success/30 bg-success/10 px-4 py-3 text-xs font-bold text-success">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          <span>{feedback}</span>
        </div>
      ) : null}

      {/* 6 Automation Templates Grid */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {AUTOMATION_TEMPLATES.map((tpl) => {
          const existing = campaigns.find((c) => c.template_type === tpl.type);
          const isActive = existing?.status === "active";
          const isBusy = busyType === tpl.type;

          return (
            <div
              key={tpl.type}
              className="flex flex-col justify-between rounded-3xl border border-line bg-surface p-5 shadow-2xs"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="rounded-full bg-canvas px-2.5 py-1 text-[11px] font-semibold text-muted">
                    {tpl.triggerLabel}
                  </span>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                      isActive ? "bg-success/15 text-success" : "bg-canvas text-muted"
                    }`}
                  >
                    {isActive ? "مفعّلة" : "متوقفة"}
                  </span>
                </div>

                <h3 className="mt-3 text-base font-bold text-navy">{tpl.title}</h3>
                <p className="mt-2 rounded-2xl bg-cream p-3 text-xs leading-relaxed text-navy/90">
                  {tpl.sampleDarijaBody}
                </p>
                <p className="font-num mt-2 text-[10px] text-muted">
                  Template: {tpl.whatsappTemplateName}
                </p>
              </div>

              <button
                type="button"
                disabled={isBusy}
                onClick={() => toggleTemplate(tpl.type)}
                className={`mt-4 inline-flex min-h-10 w-full cursor-pointer items-center justify-center gap-1.5 rounded-full text-xs font-bold transition-colors ${
                  isActive
                    ? "border border-line bg-canvas text-navy hover:bg-surface"
                    : "bg-navy text-white hover:bg-navy-light"
                }`}
              >
                {isBusy ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <Power className="h-3.5 w-3.5 text-orange" />
                )}
                <span>{isActive ? "إيقاف الأتمتة" : "تفعيل الأتمتة"}</span>
              </button>
            </div>
          );
        })}
      </div>

      <div className="flex items-start gap-2.5 rounded-2xl border border-line bg-surface p-4 text-xs text-muted">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-orange" />
        <span>
          كل رسالة كتتسجل فـ `notification_logs` و `campaign_recipients` مع حالة التسليم
          وحماية ضد إرسال رسائل لزبناء غير موافقين.
        </span>
      </div>
    </div>
  );
}
