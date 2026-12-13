export type Locale = "ar-MA" | "fr" | "en";

export const DEFAULT_LOCALE: Locale = "ar-MA";

export interface LocaleMeta {
  code: Locale;
  label: string;
  nativeLabel: string;
  dir: "rtl" | "ltr";
  status: "active" | "planned";
}

export const LOCALES: Record<Locale, LocaleMeta> = {
  "ar-MA": {
    code: "ar-MA",
    label: "Moroccan Darija",
    nativeLabel: "الدارجة المغربية",
    dir: "rtl",
    status: "active",
  },
  fr: {
    code: "fr",
    label: "French",
    nativeLabel: "Français",
    dir: "ltr",
    status: "planned",
  },
  en: {
    code: "en",
    label: "English",
    nativeLabel: "English",
    dir: "ltr",
    status: "planned",
  },
};

export function getDirection(locale: Locale = DEFAULT_LOCALE): "rtl" | "ltr" {
  return LOCALES[locale].dir;
}
