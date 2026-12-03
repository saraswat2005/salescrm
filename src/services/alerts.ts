import { DealStage } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { SessionUser } from "@/services/auth";
import { visibleDealsWhere } from "@/services/permissions";

function startOfTodayUtc(): Date {
  const now = new Date();
  return new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
}

export async function listOverdueAlerts(user: SessionUser) {
  const today = startOfTodayUtc();

  const deals = await prisma.deal.findMany({
    where: {
      AND: [
        visibleDealsWhere(user),
        { stage: { notIn: [DealStage.won, DealStage.lost] } },
        { expectedCloseDate: { lt: today } },
      ],
    },
    include: {
      company: { select: { id: true, name: true } },
      owner: { select: { id: true, name: true, email: true } },
      alertDismissals: {
        where: { userId: user.id },
        select: { dismissedCloseDate: true },
      },
    },
    orderBy: { expectedCloseDate: "asc" },
  });

  return deals.filter((deal) => {
    const dismissal = deal.alertDismissals[0];
    if (!dismissal || !deal.expectedCloseDate) return true;
    return (
      dismissal.dismissedCloseDate.toISOString().slice(0, 10) !==
      deal.expectedCloseDate.toISOString().slice(0, 10)
    );
  });
}

export async function getOverdueAlertCount(user: SessionUser): Promise<number> {
  const alerts = await listOverdueAlerts(user);
  return alerts.length;
}

export async function dismissOverdueAlert(user: SessionUser, dealId: string) {
  const deal = await prisma.deal.findFirst({
    where: { id: dealId, deletedAt: null },
    select: { id: true, ownerId: true, expectedCloseDate: true },
  });
  if (!deal || deal.ownerId !== user.id) {
    throw new Error("Only the deal owner can dismiss this alert");
  }
  if (!deal.expectedCloseDate) {
    throw new Error("Deal has no expected close date");
  }

  return prisma.alertDismissal.upsert({
    where: { dealId_userId: { dealId, userId: user.id } },
    update: { dismissedCloseDate: deal.expectedCloseDate },
    create: {
      dealId,
      userId: user.id,
      dismissedCloseDate: deal.expectedCloseDate,
    },
  });
}
