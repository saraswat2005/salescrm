"use client";

import React from "react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Badge, Button } from "@/components/ui";
import { useQuery } from "@/lib/api";

interface AppShellProps {
  user: { name: string; role: string } | null;
  alertCount: number;
  children: React.ReactNode;
}

export function AppShell({ user, alertCount, children }: AppShellProps) {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const router = useRouter();
  const { data: alertsData } = useQuery<{ count: number }>(
    user ? "/api/alerts" : null,
    { initialData: { count: alertCount }, pollIntervalMs: 60_000 }
  );
  const liveAlertCount = alertsData?.count ?? alertCount;

  if (!user || pathname === "/login") {
    return <>{children}</>;
  }

  const isMyDeals = pathname === "/deals" && searchParams.get("mine") === "true";

  const links = [
    { href: "/", label: "Dashboard", active: pathname === "/" },
    { href: "/deals", label: "Deals", active: pathname === "/deals" && !isMyDeals },
    { href: "/deals?mine=true", label: "My Deals", active: isMyDeals },
    { href: "/companies", label: "Companies", active: pathname.startsWith("/companies") },
    { href: "/alerts", label: "Alerts", active: pathname === "/alerts", badge: liveAlertCount },
  ];

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
    router.refresh();
  }

  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-slate-50">
      <aside className="hidden md:flex md:w-60 md:flex-col bg-white border-r border-slate-200 p-4 gap-6">
        <Link href="/" className="text-lg font-semibold text-indigo-600 px-2">
          Sales CRM
        </Link>
        <nav className="flex flex-col gap-1 flex-1">
          {links.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              className={`flex items-center justify-between rounded-lg px-3 py-2 text-sm font-medium transition ${
                l.active
                  ? "bg-indigo-50 text-indigo-700"
                  : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
              }`}
            >
              <span>{l.label}</span>
              {l.badge !== undefined && l.badge > 0 && (
                <span className="rounded-full bg-red-600 px-2 py-0.5 text-xs font-semibold text-white">
                  {l.badge}
                </span>
              )}
            </Link>
          ))}
          {user.role === "manager" && (
            <a
              href="/api/deals/export"
              className="mt-2 rounded-lg px-3 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100 hover:text-slate-900"
            >
              Export CSV
            </a>
          )}
        </nav>
      </aside>

      <div className="flex-1 flex flex-col min-w-0">
        <header className="bg-white border-b border-slate-200 px-4 md:px-6 h-14 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 md:hidden overflow-x-auto">
            <Link href="/" className="font-semibold text-indigo-600 text-sm shrink-0">
              Sales CRM
            </Link>
            {links.map((l) => (
              <Link
                key={l.href}
                href={l.href}
                className={`text-xs font-medium shrink-0 px-2 py-1 rounded-md ${
                  l.active ? "bg-indigo-50 text-indigo-700" : "text-slate-600"
                }`}
              >
                {l.label}
                {l.badge !== undefined && l.badge > 0 ? ` (${l.badge})` : ""}
              </Link>
            ))}
          </div>
          <div className="hidden md:block" />
          <div className="flex items-center gap-3 shrink-0">
            <span className="text-sm font-medium text-slate-700">{user.name}</span>
            <Badge tone={user.role === "manager" ? "indigo" : "gray"}>{user.role}</Badge>
            <Button variant="secondary" onClick={handleLogout} className="px-2.5 py-1 text-xs">
              Logout
            </Button>
          </div>
        </header>

        <div className="flex-1">{children}</div>
      </div>
    </div>
  );
}
