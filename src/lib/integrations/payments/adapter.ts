export type PaymentProviderCode = "manual_virement" | "cmi" | "payzone" | "stripe";

export interface PaymentProviderStatus {
  code: PaymentProviderCode;
  label: string;
  configured: boolean;
  description: string;
}

export function getAvailablePaymentProviders(): PaymentProviderStatus[] {
  return [
    {
      code: "manual_virement",
      label: "تحويل بنكي / تفعيل يدوي (Pilot المغرب)",
      configured: true,
      description: "جاهز للانطلاقة مع المحلات المغربية الأولى وتفعيل الاشتراك مباشرة من لوحة Super-Admin.",
    },
    {
      code: "cmi",
      label: "CMI (البطاقات البنكية المغربية)",
      configured: Boolean(process.env.CMI_CLIENT_ID && process.env.CMI_STORE_KEY),
      description: "محول جاهز للربط عند الحصول على عقد التاجر (Contrat TPE e-commerce CMI).",
    },
    {
      code: "payzone",
      label: "Payzone Morocco",
      configured: Boolean(process.env.PAYZONE_MERCHANT_ACCOUNT && process.env.PAYZONE_SECRET_KEY),
      description: "محول جاهز لربط بوابة Payzone للأداء بالدرهم المغربي.",
    },
    {
      code: "stripe",
      label: "Stripe (البطاقات الدولية)",
      configured: Boolean(process.env.STRIPE_SECRET_KEY),
      description: "محول متوافق مع Stripe للاشتراكات الدولية والتوسع المغاربي.",
    },
  ];
}
