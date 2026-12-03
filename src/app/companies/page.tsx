import { redirect } from "next/navigation";
import { Role } from "@prisma/client";
import { getCurrentUser } from "@/lib/session";
import { prisma } from "@/lib/prisma";
import { listCompanies } from "@/services/companies";
import { CompaniesClient } from "@/components/CompaniesClient";

export default async function CompaniesPage({
  searchParams,
}: {
  searchParams: Promise<{ archived?: string }>;
}) {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const sp = await searchParams;
  const includeArchived = sp.archived === "true";
  const [companies, users] = await Promise.all([
    listCompanies(user, { includeArchived }),
    user.role === Role.manager
      ? prisma.user.findMany({
          where: { role: Role.rep },
          select: { id: true, name: true },
          orderBy: { name: "asc" },
        })
      : Promise.resolve([]),
  ]);

  return (
    <main className="max-w-4xl mx-auto p-6 space-y-6">
      <h1 className="text-2xl font-semibold text-slate-900">Companies</h1>
      <CompaniesClient
        companies={companies.map((c) => ({
          id: c.id,
          name: c.name,
          industry: c.industry,
          website: c.website,
          archivedAt: c.archivedAt ? c.archivedAt.toISOString() : null,
        }))}
        includeArchived={includeArchived}
        isManager={user.role === Role.manager}
        users={users}
      />
    </main>
  );
}
