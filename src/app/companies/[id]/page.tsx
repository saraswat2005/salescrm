import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { getCurrentUser } from "@/lib/session";
import { getCompanyById } from "@/services/companies";
import { createDeal } from "@/services/deals";
import { formatMoney } from "@/lib/format";
import { Badge, Button, Card, EmptyState, Input, StageBadge } from "@/components/ui";

export default async function CompanyDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const { id } = await params;
  const company = await getCompanyById(user, id);
  if (!company) notFound();

  async function createDealAction(formData: FormData) {
    "use server";
    const current = await getCurrentUser();
    if (!current) redirect("/login");
    await createDeal(current, {
      title: String(formData.get("title") ?? ""),
      companyId: id,
      value: String(formData.get("value") ?? "0"),
      expectedCloseDate: String(formData.get("expectedCloseDate") ?? "") || null,
    });
    revalidatePath(`/companies/${id}`);
  }

  return (
    <main className="max-w-4xl mx-auto p-6 space-y-6">
      <div>
        <Link href="/companies" className="text-sm text-indigo-600 hover:underline">
          ← Back to Companies
        </Link>
        <div className="flex items-center gap-2 mt-2">
          <h1 className="text-2xl font-semibold text-slate-900">{company.name}</h1>
          {company.archivedAt && <Badge tone="gray">Archived</Badge>}
        </div>
        <p className="text-sm text-slate-600 mt-1">
          {company.industry ?? "No industry"}
          {company.website ? ` • ${company.website}` : ""}
        </p>
      </div>

      <Card className="p-4 space-y-3">
        <h2 className="font-medium text-slate-900">New deal</h2>
        <form action={createDealAction} className="grid sm:grid-cols-4 gap-2">
          <Input name="title" required placeholder="Deal title" />
          <Input name="value" required type="number" step="0.01" min="0" placeholder="Value" />
          <Input name="expectedCloseDate" type="date" />
          <Button type="submit">New deal</Button>
        </form>
      </Card>

      <section className="space-y-3">
        <h2 className="text-lg font-medium text-slate-900">
          Deals ({company.deals.length})
        </h2>
        <Card className="divide-y divide-slate-200">
          {company.deals.length === 0 ? (
            <EmptyState message="No visible deals." />
          ) : (
            company.deals.map((d) => (
              <div key={d.id} className="p-4 flex items-center justify-between">
                <div className="space-y-1">
                  <Link
                    href={`/deals/${d.id}`}
                    className="font-medium text-slate-900 hover:text-indigo-600 hover:underline"
                  >
                    {d.title}
                  </Link>
                  <div className="flex items-center gap-2 text-xs text-slate-500">
                    <StageBadge stage={d.stage} />
                    <span>Owner: {d.owner.name}</span>
                  </div>
                </div>
                <p className="text-sm font-mono font-medium text-slate-900">
                  {formatMoney(d.value)}
                </p>
              </div>
            ))
          )}
        </Card>
      </section>
    </main>
  );
}
