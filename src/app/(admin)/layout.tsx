import type { Metadata } from "next";
import { Inter } from "next/font/google";

const inter = Inter({
  subsets: ["latin"],
  weight: ["400", "600", "700"],
  variable: "--font-inter",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Sakthi Agri Clinic — Staff Operations & RBAC Admin",
  description:
    "Internal Karamadai Operations Console for Sales, GST 2.0, Compliance Locks, Soil Lab, Farm Visits, Nursery RFQs, and AI Escalations.",
};

export default function AdminRootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={inter.variable}>
      <body className="min-h-dvh bg-canvas text-ink antialiased">
        {children}
      </body>
    </html>
  );
}
