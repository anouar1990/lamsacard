import type { Metadata, Viewport } from "next";
import { IBM_Plex_Sans, IBM_Plex_Sans_Arabic } from "next/font/google";
import "./globals.css";

const ibmPlexArabic = IBM_Plex_Sans_Arabic({
  subsets: ["arabic", "latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-arabic",
  display: "swap",
});

const ibmPlexLatin = IBM_Plex_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-latin",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "لمسة كارد | بطاقة الوفاء الرقمية للمحلات المغربية",
    template: "%s | لمسة كارد",
  },
  description:
    "خلي زبناءك يرجعو عندك، وكافئهم على كل زيارة. بطاقات وفاء رقمية بالطوابع، النقاط، والكاشباك عبر QR و Apple Wallet و Google Wallet بلا تطبيق.",
  keywords: [
    "بطاقة الوفاء",
    "لمسة كارد",
    "LamsaCard",
    "برنامج الوفاء المغرب",
    "بطاقة ولاء رقمية",
    "QR loyalty Morocco",
  ],
  openGraph: {
    title: "لمسة كارد — خلي زبناءك يرجعو عندك",
    description:
      "دير بطاقة الوفاء ديال محلك فتيليفون الزبون، كافئ كل زيارة، وخليه يرجع عندك مرة مور مرة. بلا تطبيق وبلا تعقيدات.",
    locale: "ar_MA",
    type: "website",
    siteName: "لمسة كارد | LamsaCard",
  },
};

export const viewport: Viewport = {
  themeColor: "#17243B",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="ar-MA"
      dir="rtl"
      className={`${ibmPlexArabic.variable} ${ibmPlexLatin.variable}`}
    >
      <body className="min-h-screen bg-canvas text-navy antialiased selection:bg-orange/20 selection:text-navy">
        {children}
      </body>
    </html>
  );
}
