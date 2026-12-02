import Link from "next/link";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { getCurrentUser } from "@/lib/session";
import { dismissOverdueAlert, listOverdueAlerts } from "@/services/alerts";
import { Button, Card, EmptyState, StageBadge } from "@/components/ui";

export default async function AlertsPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const alerts = await listOverdueAlerts(user);
  const todayMs = Date.UTC(
    new Date().getUTCFullYear(),
    new Date().getUTCMonth(),
    new Date().getUTCDate()
  );

  async function dismissAction(formData: FormData) {
    "use server";
    const current = await getCurrentUser();
    if (!current) redirect("/login");
    const dealId = String(formData.get("dealId") ?? "");
    if (dealId) {
      await dismissOverdueAlert(current, dealId);
      revalidatePath("/alerts");
      revalidatePath("/", "layout");
    }
  }

  return (
    <main className="max-w-4xl mx-auto p-6 space-y-6">
      <h1 className="text-2xl font-semibold text-slate-900">
        Overdue Alerts ({alerts.length})
      </h1>

      <Card className="divide-y divide-slate-200">
        {alerts.length === 0 ? (
          <EmptyState message="No overdue deals." />
        ) : (
          alerts.map((d) => {
            const daysOverdue = d.expectedCloseDate
              ? Math.max(
                  1,
                  Math.floor((todayMs - d.expectedCloseDate.getTime()) / (24 * 60 * 60 * 1000))
                )
              : 0;
            return (
              <div key={d.id} className="p-4 flex items-center justify-between gap-4">
                <div className="space-y-1">
                  <Link
                    href={`/deals/${d.id}`}
                    className="font-medium text-slate-900 hover:text-indigo-600 hover:underline"
                  >
                    {d.title}
                  </Link>
                  <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                    <span>{d.company.name}</span>
                    <StageBadge stage={d.stage} />
                    <span className="text-red-600 font-medium">{daysOverdue}d overdue</span>
                    <span>Owner: {d.owner.name}</span>
                  </div>
                </div>
                {d.ownerId === user.id && (
                  <form action={dismissAction}>
                    <input type="hidden" name="dealId" value={d.id} />
                    <Button type="submit" variant="secondary" className="text-xs px-3 py-1.5">
                      Dismiss
                    </Button>
                  </form>
                )}
              </div>
            );
          })
        )}
      </Card>
    </main>
  );
}
