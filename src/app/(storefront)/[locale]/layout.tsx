import type { Metadata } from "next";
import { Inter, Noto_Sans_Tamil } from "next/font/google";
import { notFound } from "next/navigation";
import { hasLocale, NextIntlClientProvider } from "next-intl";
import { getMessages, setRequestLocale } from "next-intl/server";
import { routing } from "@/i18n/routing";
import { AppProviders } from "@/components/providers/AppProviders";
import { SiteHeader } from "@/components/navigation/SiteHeader";
import { SiteFooter } from "@/components/navigation/SiteFooter";
import { MobileBottomBar } from "@/components/navigation/MobileBottomBar";

const inter = Inter({
  subsets: ["latin"],
  weight: ["400", "600", "700"],
  variable: "--font-inter",
  display: "swap",
});

const notoSansTamil = Noto_Sans_Tamil({
  subsets: ["tamil"],
  weight: ["400", "600", "700"],
  variable: "--font-noto-tamil",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Sakthi Agri Clinic | Bio-First Agritech & SAB Nursery, Karamadai",
  description:
    "21+ years serving Tamil Nadu farmers with Bio-First agri inputs, FCO verified soil conditioners, SAB Nursery saplings, soil testing, and expert farm visits.",
};

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export default async function LocaleLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) {
    notFound();
  }

  setRequestLocale(locale);
  const messages = await getMessages();

  return (
    <html lang={locale} className={`${inter.variable} ${notoSansTamil.variable}`}>
      <body className="flex min-h-dvh flex-col bg-canvas text-ink antialiased">
        <NextIntlClientProvider locale={locale} messages={messages}>
          <AppProviders>
            <SiteHeader />
            <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:py-8">
              {children}
            </main>
            <SiteFooter />
            <MobileBottomBar />
          </AppProviders>
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
