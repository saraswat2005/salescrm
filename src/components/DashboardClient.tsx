"use client";

import React from "react";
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

export function DashboardClient({ initialData }: { initialData: DashboardData }) {
  const { data } = useQuery<DashboardData>("/api/dashboard", {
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
    <main className="max-w-5xl mx-auto p-6 space-y-6">
      <h1 className="text-2xl font-semibold text-slate-900">Pipeline Dashboard</h1>

      <section className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card className="p-4">
          <p className="text-xs text-slate-500">Open Deals</p>
          <p className="text-2xl font-semibold mt-1">{d.openDealsCount}</p>
        </Card>
        <Card className="p-4">
          <p className="text-xs text-slate-500">Weighted Pipeline</p>
          <p className="text-2xl font-mono font-semibold mt-1 text-indigo-600">
            {formatMoney(d.weightedPipeline)}
          </p>
        </Card>
        <Card className="p-4">
          <p className="text-xs text-slate-500">Won This Month</p>
          <p className="text-2xl font-semibold mt-1">
            {d.wonThisMonth.count}{" "}
            <span className="text-sm font-mono text-slate-500">
              ({formatMoney(d.wonThisMonth.value)})
            </span>
          </p>
        </Card>
        <Card className="p-4">
          <p className="text-xs text-slate-500">Lost This Month</p>
          <p className="text-2xl font-semibold mt-1">
            {d.lostThisMonth.count}{" "}
            <span className="text-sm font-mono text-slate-500">
              ({formatMoney(d.lostThisMonth.value)})
            </span>
          </p>
        </Card>
      </section>

      <section className="grid md:grid-cols-2 gap-6">
        <Card className="p-5 space-y-3">
          <h2 className="font-medium text-slate-900">Open Deals by Stage</h2>
          <div className="space-y-3 text-sm">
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
