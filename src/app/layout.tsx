import type { Metadata } from "next";
import { Inter, Noto_Sans_Tamil } from "next/font/google";
import "./globals.css";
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
  title: "Sakthi Agri Clinic | Karamadai Living Soil — Bio-First Agritech",
  description:
    "21+ years serving Tamil Nadu farmers with Bio-First agri inputs, FCO verified soil conditioners, SAB Nursery saplings, soil testing, and expert farm visits.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`${inter.variable} ${notoSansTamil.variable}`}>
      <body className="flex min-h-dvh flex-col bg-canvas text-ink antialiased">
        <AppProviders>
          <SiteHeader />
          <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:py-8">
            {children}
          </main>
          <SiteFooter />
          <MobileBottomBar />
        </AppProviders>
      </body>
    </html>
  );
}
