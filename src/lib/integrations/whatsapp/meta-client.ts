export type AutomationTemplateType =
  | "birthday"
  | "win_back"
  | "reward_reminder"
  | "welcome"
  | "referral"
  | "review_request";

export interface AutomationTemplateDef {
  type: AutomationTemplateType;
  title: string;
  triggerLabel: string;
  whatsappTemplateName: string;
  sampleDarijaBody: string;
}

export const AUTOMATION_TEMPLATES: AutomationTemplateDef[] = [
  {
    type: "birthday",
    title: "حملة عيد الميلاد",
    triggerLabel: "تلقائي يوم عيد ميلاد الزبون",
    whatsappTemplateName: "lamsa_birthday_offer_ar",
    sampleDarijaBody: "عيد ميلاد سعيد {{1}}! عندنا ليك هدية خاصة فـ {{2}} هاد السيمانة.",
  },
  {
    type: "win_back",
    title: "استرجاع الزبناء الغائبين",
    triggerLabel: "بعد 30 يوم بلا زيارة",
    whatsappTemplateName: "lamsa_winback_30d_ar",
    sampleDarijaBody: "توحشناك {{1}} فـ {{2}}! رصيد الوفاء ديالك مازال محفوظ ومستعد للزيارة الجاية.",
  },
  {
    type: "reward_reminder",
    title: "تذكير بالهدية الجاهزة",
    triggerLabel: "عند توفر هدية غير مستبدلة",
    whatsappTemplateName: "lamsa_reward_ready_ar",
    sampleDarijaBody: "مبروك {{1}}! هديتك فـ {{2}} واجدة، وري بطاقتك الرقمية وقتما زرتينا.",
  },
  {
    type: "welcome",
    title: "الترحيب بالعضو الجديد",
    triggerLabel: "مباشرة بعد الانضمام",
    whatsappTemplateName: "lamsa_welcome_member_ar",
    sampleDarijaBody: "مرحبا بيك {{1}} فبرنامج وفاء {{2}}! رابط بطاقتك الرقمية محفوظ عندك بلا تطبيق.",
  },
  {
    type: "referral",
    title: "حملة دعوة الأصدقاء",
    triggerLabel: "بعد الزيارة الثانية",
    whatsappTemplateName: "lamsa_referral_invite_ar",
    sampleDarijaBody: "جيب صاحبك لـ {{2}} وربحو بجوج مكافأة إضافية فبطاقة الوفاء ديالكم.",
  },
  {
    type: "review_request",
    title: "طلب تقييم Google",
    triggerLabel: "بعد 3 زيارات للزبناء الوفيّين",
    whatsappTemplateName: "lamsa_google_review_ar",
    sampleDarijaBody: "عجباتك تجربتك فـ {{2}}؟ شاركينا تقييمك على Google فـ 20 ثانية.",
  },
];

export function isWhatsAppCloudConfigured(): boolean {
  return Boolean(
    process.env.WHATSAPP_CLOUD_ACCESS_TOKEN && process.env.WHATSAPP_PHONE_NUMBER_ID
  );
}

/**
 * Official Meta WhatsApp Business Cloud API dispatch adapter.
 * Strictly requires verified opt-in before calling and never uses unofficial WhatsApp Web automation.
 */
export async function sendWhatsAppTemplateMessage(params: {
  toPhoneE164: string;
  templateName: string;
  languageCode?: string;
  bodyVariables: string[];
  hasMarketingOptIn: boolean;
}): Promise<{ ok: boolean; status: "sent" | "not_configured" | "opted_out" | "failed"; messageId?: string; error?: string }> {
  if (!params.hasMarketingOptIn) {
    return { ok: false, status: "opted_out", error: "Customer has not granted WhatsApp marketing consent." };
  }

  const token = process.env.WHATSAPP_CLOUD_ACCESS_TOKEN;
  const phoneNumberId = process.env.WHATSAPP_PHONE_NUMBER_ID;

  if (!token || !phoneNumberId) {
    return {
      ok: false,
      status: "not_configured",
      error: "Meta WhatsApp Business Cloud API credentials are not configured yet.",
    };
  }

  const response = await fetch(
    `https://graph.facebook.com/v21.0/${phoneNumberId}/messages`,
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        messaging_product: "whatsapp",
        to: params.toPhoneE164.replace(/^\+/, ""),
        type: "template",
        template: {
          name: params.templateName,
          language: { code: params.languageCode ?? "ar" },
          components: [
            {
              type: "body",
              parameters: params.bodyVariables.map((text) => ({ type: "text", text })),
            },
          ],
        },
      }),
    }
  );

  if (!response.ok) {
    const errText = await response.text();
    return { ok: false, status: "failed", error: errText };
  }

  const json = (await response.json()) as { messages?: Array<{ id: string }> };
  return { ok: true, status: "sent", messageId: json.messages?.[0]?.id };
}
