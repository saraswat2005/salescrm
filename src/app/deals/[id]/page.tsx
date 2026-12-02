import { notFound, redirect } from "next/navigation";
import { Role } from "@prisma/client";
import { getCurrentUser } from "@/lib/session";
import { prisma } from "@/lib/prisma";
import { getDealById } from "@/services/deals";
import { DealDetailClient } from "@/components/DealDetailClient";

export default async function DealDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const { id } = await params;
  const [deal, allUsers] = await Promise.all([
    getDealById(user, id),
    prisma.user.findMany({ select: { id: true, name: true }, orderBy: { name: "asc" } }),
  ]);
  if (!deal) notFound();

  return (
    <DealDetailClient
      deal={{
        id: deal.id,
        title: deal.title,
        stage: deal.stage,
        value: deal.value.toString(),
        expectedCloseDate: deal.expectedCloseDate
          ? deal.expectedCloseDate.toISOString().slice(0, 10)
          : null,
        company: { id: deal.company.id, name: deal.company.name },
        owner: deal.owner,
        collaborators: deal.collaborators,
        events: deal.events.map((ev) => ({
          id: ev.id,
          eventType: ev.eventType,
          fromStage: ev.fromStage,
          toStage: ev.toStage,
          reason: ev.reason,
          metadata: ev.metadata,
          createdAt: ev.createdAt.toISOString(),
          actor: { id: ev.actor.id, name: ev.actor.name },
        })),
      }}
      currentUserId={user.id}
      isManager={user.role === Role.manager}
      allUsers={allUsers}
    />
  );
}
