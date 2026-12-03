import Link from "next/link";
import { redirect } from "next/navigation";
import { DealStage, Role } from "@prisma/client";
import { getCurrentUser } from "@/lib/session";
import { prisma } from "@/lib/prisma";
import { listDeals } from "@/services/deals";
import { listCompanies } from "@/services/companies";
import { DealsClient } from "@/components/DealsClient";

export default async function DealsPage({
  searchParams,
}: {
  searchParams: Promise<{
    search?: string;
    companyId?: string;
    stage?: string;
    ownerId?: string;
    mine?: string;
    sortBy?: string;
    sortOrder?: string;
    page?: string;
  }>;
}) {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const sp = await searchParams;
  const stage =
    sp.stage && Object.values(DealStage).includes(sp.stage as DealStage)
      ? (sp.stage as DealStage)
      : undefined;
  const sortBy =
    sp.sortBy === "value" ||
    sp.sortBy === "expectedCloseDate" ||
    sp.sortBy === "updatedAt"
      ? sp.sortBy
      : "updatedAt";
  const sortOrder = sp.sortOrder === "asc" ? "asc" : "desc";
  const mine = sp.mine === "true";
  const page = Math.max(1, Number(sp.page ?? "1") || 1);

  const [{ deals, total, pageSize }, companies, users] = await Promise.all([
    listDeals(user, {
      search: sp.search,
      companyId: sp.companyId,
      stage,
      ownerId: sp.ownerId,
      mine,
      sortBy,
      sortOrder,
      page,
      pageSize: 20,
    }),
    listCompanies(user),
    user.role === Role.manager
      ? prisma.user.findMany({
          where: { role: Role.rep },
          select: { id: true, name: true },
          orderBy: { name: "asc" },
        })
      : Promise.resolve([]),
  ]);

  return (
    <main className="max-w-6xl mx-auto p-6 space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold text-slate-900">
          {mine ? "My Deals" : "Deals"} ({total})
        </h1>
        <Link
          href={mine ? "/deals" : "/deals?mine=true"}
          className="px-3.5 py-2 rounded-lg border border-slate-300 bg-white text-sm font-medium text-slate-700 hover:bg-slate-50"
        >
          {mine ? "All Visible Deals" : "My Deals"}
        </Link>
      </div>

      <DealsClient
        deals={deals.map((d) => ({
          id: d.id,
          title: d.title,
          stage: d.stage,
          value: d.value.toString(),
          expectedCloseDate: d.expectedCloseDate
            ? d.expectedCloseDate.toISOString().slice(0, 10)
            : null,
          updatedAt: d.updatedAt.toISOString(),
          company: d.company,
          owner: d.owner,
        }))}
        total={total}
        page={page}
        pageSize={pageSize}
        mine={mine}
        isManager={user.role === Role.manager}
        companies={companies.map((c) => ({ id: c.id, name: c.name }))}
        users={users}
        initialFilters={{
          search: sp.search ?? "",
          companyId: sp.companyId ?? "",
          stage: stage ?? "",
          ownerId: sp.ownerId ?? "",
          sortBy,
          sortOrder,
        }}
      />
    </main>
  );
}
