"use client";

import React from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  AlertTriangle,
  Building2,
  CalendarCheck,
  FlaskConical,
  IndianRupee,
  LayoutDashboard,
  LogOut,
  Package,
  PhoneCall,
  ShoppingBag,
  Sprout,
  Store,
  TreePine,
  Users,
  Warehouse,
} from "lucide-react";
import { canRoleAccessAdminPath, SessionUser } from "@/lib/rbac";

const NAV_ITEMS = [
  { href: "/admin", label: "Executive Overview", icon: LayoutDashboard },
  { href: "/admin/sales", label: "Sales & GST 2.0", icon: ShoppingBag },
  { href: "/admin/billing", label: "Billing & Collections", icon: IndianRupee },
  { href: "/admin/billing/follow-ups", label: "Payment Follow-Ups", icon: PhoneCall },
  { href: "/admin/products", label: "Products & Compliance", icon: Package },
  { href: "/admin/fertilizer-jv", label: "JV Wholesale Stock", icon: Warehouse },
  { href: "/admin/fertilizer-jv/shops", label: "JV Fertilizer Shops", icon: Store },
  { href: "/admin/fertilizer-jv/stocks", label: "Shop Stock Matrix", icon: Building2 },
  { href: "/admin/farmers", label: "Farmers 360", icon: Users },
  { href: "/admin/soil-reports", label: "Soil & Water Lab", icon: FlaskConical },
  { href: "/admin/farm-visits", label: "Farm Visits", icon: CalendarCheck },
  { href: "/admin/nursery-rfqs", label: "Nursery & ESG RFQs", icon: TreePine },
  { href: "/admin/ai-escalations", label: "AI Escalations", icon: AlertTriangle },
];

export function AdminShell({
  session,
  children,
}: {
  session: SessionUser;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/admin/login");
    router.refresh();
  };

  return (
    <div className="min-h-dvh bg-canvas lg:grid lg:grid-cols-[260px_1fr]">
      <aside className="bg-brand-gradient text-white flex flex-col justify-between p-4 lg:min-h-dvh">
        <div className="space-y-6">
          <div className="flex items-center gap-2.5 border-b border-white/20 pb-4">
            <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-leaf text-white">
              <Sprout className="h-6 w-6" />
            </span>
            <div>
              <div className="font-bold leading-tight">Sakthi Admin</div>
              <div className="text-xs text-white/80">Karamadai Ops</div>
            </div>
          </div>

          <div className="rounded-xl bg-white/10 p-3 text-xs space-y-1">
            <div className="font-bold text-sm">{session.fullName}</div>
            <span className="inline-block rounded bg-leaf px-2 py-0.5 text-[11px] font-bold text-white">
              {session.role}
            </span>
          </div>

          <nav aria-label="Admin sidebar" className="space-y-1">
            {NAV_ITEMS.filter((item) =>
              canRoleAccessAdminPath(session.role, item.href)
            ).map((item) => {
              const Icon = item.icon;
              const active =
                item.href === "/admin"
                  ? pathname === "/admin"
                  : pathname === item.href || pathname.startsWith(`${item.href}/`);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`pressable flex min-h-11 items-center gap-2.5 rounded-lg px-3 text-sm font-semibold ${
                    active
                      ? "bg-surface text-canopy font-bold"
                      : "text-white/95 hover:bg-white/15"
                  }`}
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="mt-6 border-t border-white/20 pt-4 space-y-2">
          <Link
            href="/"
            className="block rounded-lg border border-white/25 px-3 py-2 text-center text-xs font-bold text-white hover:bg-white/15"
          >
            ← Back to Storefront
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            className="pressable flex min-h-11 w-full items-center justify-center gap-2 rounded-lg bg-terracotta px-3 text-sm font-bold text-white hover:bg-terracotta-hover"
          >
            <LogOut className="h-4 w-4" />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      <main className="p-4 sm:p-6 lg:p-8 max-w-7xl w-full">{children}</main>
    </div>
  );
}
