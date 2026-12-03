"use client";

import React from "react";
import Link from "next/link";
import { formatMoney } from "@/lib/format";
import { useQuery } from "@/lib/api";
import { Card, StageBadge, Table } from "@/components/ui";

export interface DashboardData {
  openDealsCount: number;
  openPipeline: string;
  weightedPipeline: string;
  wonThisMonth: { count: number; value: string };
  lostThisMonth: { count: number; value: string };
  byStage: { stage: string; count: number; value: string }[];
  byOwner: { ownerId: string; ownerName: string; count: number; value: string }[];
  wonPerWeek: { week: string; count: number; value: string }[];
}

function getLast8CalendarWeeks(): string[] {
  const now = new Date();
  const day = now.getUTCDay();
  const diffToMonday = day === 0 ? -6 : 1 - day;
  const currentMonday = new Date(
    Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() + diffToMonday)
  );
  const weeks: string[] = [];
  for (let i = 7; i >= 0; i--) {
    const d = new Date(currentMonday.getTime() - i * 7 * 24 * 60 * 60 * 1000);
    weeks.push(d.toISOString().slice(0, 10));
  }
  return weeks;
}

export function DashboardClient({
  initialData,
  userName,
  userRole,
}: {
  initialData: DashboardData;
  userName: string;
  userRole: string;
}) {
  const { data, error } = useQuery<DashboardData>("/api/dashboard", {
    initialData,
    pollIntervalMs: 60_000,
  });
  const d = data ?? initialData;

  const openStages = d.byStage.filter((s) => s.stage !== "won" && s.stage !== "lost");
  const maxStageCount = Math.max(1, ...openStages.map((s) => s.count));

  const wonMap = new Map(d.wonPerWeek.map((w) => [w.week, w]));
  const weeks8 = getLast8CalendarWeeks().map((week) => ({
    week,
    count: wonMap.get(week)?.count ?? 0,
    value: wonMap.get(week)?.value ?? "0.00",
  }));
  const maxWonCount = Math.max(1, ...weeks8.map((w) => w.count));

  return (
    <main className="max-w-6xl mx-auto p-6 space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-4 border-b border-slate-300 pb-5">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-slate-500">
            Sales ledger
          </p>
          <h1 className="mt-1 text-3xl font-semibold text-slate-900">
            Pipeline Overview
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            {userRole === "manager"
              ? "A team-wide view of active opportunities and results."
              : `Welcome, ${userName}. This view includes deals you own or collaborate on.`}
          </p>
        </div>
        <Link
          href="/deals"
          className="inline-flex items-center rounded-md border border-primary-700 bg-primary-700 px-4 py-2 text-sm font-medium text-white hover:bg-primary-800"
        >
          Review deals
        </Link>
      </header>

      {error && (
        <div
          className="border border-amber-300 bg-amber-50 px-4 py-3 text-sm text-amber-900"
          role="status"
        >
          Dashboard refresh failed. Showing the most recent available figures.
        </div>
      )}

      <section className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-5">
        <Card className="p-4">
          <p className="text-xs text-slate-500">Open Deals</p>
          <p className="text-2xl font-semibold mt-1">{d.openDealsCount}</p>
        </Card>
        <Card className="p-4">
          <p className="text-xs text-slate-500">Open Pipeline</p>
          <p className="text-sm sm:text-base font-mono font-semibold mt-1 text-slate-900">
            {formatMoney(d.openPipeline)}
          </p>
        </Card>
        <Card className="p-4">
          <p className="text-xs text-slate-500">Weighted Pipeline</p>
          <p className="text-sm sm:text-base font-mono font-semibold mt-1 text-indigo-600">
            {formatMoney(d.weightedPipeline)}
          </p>
        </Card>
        <Card className="p-4">
          <p className="text-xs text-slate-500">Won This Month</p>
          <div className="mt-1 flex items-baseline gap-2">
            <p className="text-2xl font-semibold">{d.wonThisMonth.count}</p>
            <span className="text-xs font-mono text-slate-500">
              {formatMoney(d.wonThisMonth.value)}
            </span>
          </div>
        </Card>
        <Card className="p-4">
          <p className="text-xs text-slate-500">Lost This Month</p>
          <div className="mt-1 flex items-baseline gap-2">
            <p className="text-2xl font-semibold">{d.lostThisMonth.count}</p>
            <span className="text-xs font-mono text-slate-500">
              {formatMoney(d.lostThisMonth.value)}
            </span>
          </div>
        </Card>
      </section>

      <section className="grid md:grid-cols-2 gap-6">
        <Card className="p-5 space-y-3">
          <h2 className="font-medium text-slate-900">Open Deals by Stage</h2>
          <div className="space-y-3 text-sm">
            {openStages.length === 0 && (
              <div className="border border-dashed border-slate-300 bg-slate-50 p-4 text-sm text-slate-600">
                <p>No open deals are visible for this account yet.</p>
                <p className="mt-1">
                  Reps see deals they own or collaborate on. Start with a company and deal, or ask a deal owner to add you.
                </p>
                <div className="mt-3 flex gap-4">
                  <Link href="/companies" className="font-medium text-primary-700 hover:underline">
                    View companies
                  </Link>
                  <Link href="/deals" className="font-medium text-primary-700 hover:underline">
                    View deals
                  </Link>
                </div>
              </div>
            )}
            {openStages.map((s) => {
              const widthPct = Math.round((s.count / maxStageCount) * 100);
              return (
                <div key={s.stage} className="space-y-1">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <StageBadge stage={s.stage} />
                      <span className="text-slate-600">{s.count}</span>
                    </div>
                    <span className="font-mono font-medium">{formatMoney(s.value)}</span>
                  </div>
                  <div className="h-2 w-full rounded-full bg-slate-100 overflow-hidden">
                    <div
                      className="h-full bg-indigo-600 rounded-full"
                      style={{ width: `${Math.max(4, widthPct)}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </Card>

        <Card className="p-5 space-y-3">
          <h2 className="font-medium text-slate-900">By Owner</h2>
          {d.byOwner.length === 0 ? (
            <p className="border border-dashed border-slate-300 bg-slate-50 p-4 text-sm text-slate-600">
              Owner totals will appear when open deals are available.
            </p>
          ) : (
            <Table headers={["Owner", "Open Deals", "Value"]}>
              {d.byOwner.map((o) => (
                <tr key={o.ownerId}>
                  <td className="px-4 py-2.5 text-slate-700">{o.ownerName}</td>
                  <td className="px-4 py-2.5 text-slate-600">{o.count}</td>
                  <td className="px-4 py-2.5 font-mono font-medium">
                    {formatMoney(o.value)}
                  </td>
                </tr>
              ))}
            </Table>
          )}
        </Card>
      </section>

      <Card className="p-5 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-medium text-slate-900">Won Deals Per Week (Last 8 Weeks)</h2>
          <span className="text-xs text-slate-500">Count / Week</span>
        </div>
        <div className="flex items-end gap-3 h-44 pt-4 border-b border-slate-200 pb-2">
          {weeks8.map((w) => {
            const heightPct = w.count === 0 ? 0 : Math.round((w.count / maxWonCount) * 100);
            return (
              <div
                key={w.week}
                className="flex-1 flex flex-col items-center justify-end h-full gap-1"
              >
                <span className="text-xs font-medium text-slate-700">{w.count}</span>
                <div
                  className={`w-full rounded-t ${w.count === 0 ? "bg-slate-200" : "bg-indigo-600"}`}
                  style={{ height: w.count === 0 ? "4px" : `${Math.max(8, heightPct)}%` }}
                  title={`${w.week}: ${w.count} won (${formatMoney(w.value)})`}
                />
                <span className="text-[10px] text-slate-500">{w.week.slice(5)}</span>
              </div>
            );
          })}
        </div>
      </Card>
    </main>
  );
}
