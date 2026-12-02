"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Badge, Button } from "@/components/ui";
import { useQuery } from "@/lib/api";
import { spacing, colorPalette } from "@/lib/design-system";

interface AppShellProps {
  user: { name: string; role: string } | null;
  alertCount: number;
  children: React.ReactNode;
}

const NAV_LINKS = [
  { href: "/", label: "Dashboard", icon: "M3 12l2-7 5 13 2-7 5 7z" },
  { href: "/deals", label: "Deals", icon: "M19 21V5a2 2 0 00-2-2H5a2 2 0 00-2 2v16M7 21h10M7 21v-6h10v6" },
  { href: "/companies", label: "Companies", icon: "M3 21v18H9M21 21V9M3 21h18M12 21v-6H5v6M12 21v-6h7v6" },
  { href: "/alerts", label: "Alerts", icon: "M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.334-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" },
];

export function AppShell({ user, alertCount, children }: AppShellProps) {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const router = useRouter();
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const { data: alertsData } = useQuery<{ count: number }>(
    user ? "/api/alerts" : null,
    { initialData: { count: alertCount }, pollIntervalMs: 60_000 }
  );
  const liveAlertCount = alertsData?.count ?? alertCount;

  if (!user || pathname === "/login") {
    return <>{children}</>;
  }

  const isMyDeals = pathname === "/deals" && searchParams.get("mine") === "true";

  const links = NAV_LINKS.map((l) => ({
    ...l,
    href: l.href,
    active: l.href === "/"
      ? pathname === "/"
      : l.href === "/deals"
        ? pathname === "/deals" && !isMyDeals
        : l.href === "/deals?mine=true"
          ? isMyDeals
          : l.href === "/alerts"
            ? pathname === "/alerts"
            : pathname.startsWith(l.href),
    badge: l.href === "/alerts" ? liveAlertCount : undefined,
  }));

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
    router.refresh();
  }

  const SidebarContent = (
    <>
      <Link href="/" className="flex items-center gap-3 mb-8" onClick={() => setMobileNavOpen(false)}>
        <div className="w-10 h-10 rounded-xl bg-primary-50 flex items-center justify-center">
          <svg className="w-5 h-5 text-primary-600" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
          </svg>
        </div>
        <span className="text-xl font-semibold text-neutral-900">Sales CRM</span>
      </Link>

      <nav className="flex flex-col gap-1 flex-1">
        {links.map((l) => (
          <Link
            key={l.href}
            href={l.href}
            onClick={() => setMobileNavOpen(false)}
            className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-all duration-200 ${
              l.active
                ? "bg-primary-50 text-primary-700"
                : "text-neutral-600 hover:bg-neutral-100 hover:text-neutral-900"
            }`}
          >
            <svg
              className="w-5 h-5 flex-shrink-0"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
              aria-hidden="true"
            >
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={l.icon} />
            </svg>
            <span className="flex-1">{l.label}</span>
            {l.badge !== undefined && l.badge > 0 && (
              <span className="rounded-full bg-error-50 px-2 py-0.5 text-error-700 text-xs font-semibold">
                {l.badge}
              </span>
            )}
          </Link>
        ))}
        {user.role === "manager" && (
          <Link
            href="/api/deals/export"
            onClick={() => setMobileNavOpen(false)}
            className="mt-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-all duration-200 hover:bg-primary-50 hover:text-primary-700"
          >
            Export CSV
          </Link>
        )}
      </nav>
    </>
  );

  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-neutral-50">
      {/* Desktop sidebar */}
      <aside className="hidden md:flex md:w-64 md:flex-col border-r bg-white border-neutral-200 p-6 gap-6 flex-shrink-0">
        {SidebarContent}
      </aside>

      {/* Mobile sidebar overlay */}
      {mobileNavOpen && (
        <div className="fixed inset-0 z-40 md:hidden">
          <div
            className="absolute inset-0 bg-neutral-900/40"
            onClick={() => setMobileNavOpen(false)}
          />
          <aside className="absolute inset-y-0 left-0 w-64 bg-white border-r border-neutral-200 p-6 flex flex-col">
            {SidebarContent}
          </aside>
        </div>
      )}

      <div className="flex-1 flex flex-col min-w-0 bg-neutral-50">
        <header className="border-b border-neutral-200 bg-white sticky top-0 z-30">
          <div className="flex items-center justify-between gap-4 px-4 md:px-8 py-3">
            <div className="flex items-center gap-2 md:gap-3">
              <Button
                variant="ghost"
                size="sm"
                className="md:hidden flex items-center justify-center w-9 h-9 p-0 rounded-lg text-neutral-600 hover:text-neutral-900"
                onClick={() => setMobileNavOpen(true)}
                aria-label="Open menu"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                </svg>
              </Button>
              <Link href="/" className="flex items-center gap-2 md:gap-3">
                <div className="w-8 h-8 md:w-10 md:h-10 rounded-lg md:rounded-xl bg-primary-50 flex items-center justify-center">
                  <svg className="w-4 h-4 md:w-5 md:h-5 text-primary-600" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                  </svg>
                </div>
                <span className="text-lg md:text-xl font-semibold text-neutral-900">Sales CRM</span>
              </Link>
            </div>

            <div className="flex items-center gap-1 md:gap-3">
              <Button
                variant="ghost"
                size="sm"
                className="md:hidden flex items-center justify-center w-9 h-9 p-0 rounded-lg text-neutral-600 hover:text-neutral-900"
                onClick={() => router.push("/alerts")}
                aria-label="Alerts"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.334-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                </svg>
              </Button>
              <Button
                variant="ghost"
                size="sm"
                className="hidden md:flex items-center gap-2 px-3 py-1.5 text-sm text-neutral-600 hover:text-neutral-900"
                onClick={() => router.push("/alerts")}
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M18 8A6 6 0 006 8c0 7-3 9-3 9s-3-2-3-9a6 6 0 0112 0z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.73 21a2 2 0 01-3.46 0" />
                </svg>
                Alerts
                {liveAlertCount > 0 && (
                  <span className="rounded-full bg-error-50 text-error-700 px-2 py-0.5 text-xs font-semibold">
                    {liveAlertCount}
                  </span>
                )}
              </Button>

              <div className="flex items-center gap-2 md:gap-3 pl-2 md:pl-3 border-l border-neutral-200">
                <span className="hidden md:inline-block text-sm font-medium text-neutral-900">{user.name}</span>
                <Badge tone={user.role === "manager" ? "primary" : "gray"} size="sm">
                  {user.role}
                </Badge>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={handleLogout}
                  className="flex items-center gap-2 px-3 py-1.5 text-sm text-neutral-600 hover:text-neutral-900"
                >
                  <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7h12m0 0l-4-4m4 4l-4 4" />
                  </svg>
                  <span className="hidden lg:inline">Logout</span>
                </Button>
              </div>
            </div>
          </div>
        </header>

        <div className="flex-1 p-4 md:p-6 lg:p-8 overflow-y-auto">{children}</div>
      </div>
    </div>
  );
}