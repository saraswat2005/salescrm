import { DealStage, Prisma, Role } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { SessionUser } from "@/services/auth";
import { STAGE_PROBABILITY, validateTransition } from "@/services/deal-transitions";
import { deleteDeal } from "@/services/deals";
import { visibleDealsWhere } from "@/services/permissions";

export interface BulkItemResult {
  id: string;
  ok: boolean;
  reason?: string;
}

export async function bulkReassignDeals(
  user: SessionUser,
  dealIds: string[],
  newOwnerId: string
): Promise<BulkItemResult[]> {
  if (user.role !== Role.manager) {
    throw new Error("Only managers can perform bulk actions");
  }

  const targetUser = await prisma.user.findUnique({
    where: { id: newOwnerId },
    select: { id: true, role: true },
  });
  if (!targetUser || targetUser.role !== Role.rep) {
    throw new Error("A deal must be assigned to a sales rep");
  }

  const results: BulkItemResult[] = [];
  for (const id of dealIds) {
    try {
      const deal = await prisma.deal.findFirst({
        where: { id, deletedAt: null },
        select: { id: true, ownerId: true },
      });
      if (!deal) {
        results.push({ id, ok: false, reason: "Deal not found" });
        continue;
      }
      if (deal.ownerId === newOwnerId) {
        results.push({ id, ok: false, reason: "Already assigned to this owner" });
        continue;
      }

      await prisma.$transaction(async (tx) => {
        await tx.deal.update({
          where: { id },
          data: { ownerId: newOwnerId },
        });
        await tx.dealEvent.create({
          data: {
            dealId: id,
            actorId: user.id,
            eventType: "owner_reassigned",
            metadata: { fromOwnerId: deal.ownerId, toOwnerId: newOwnerId },
          },
        });
      });

      results.push({ id, ok: true });
    } catch (err) {
      results.push({
        id,
        ok: false,
        reason: err instanceof Error ? err.message : "Reassign failed",
      });
    }
  }

  return results;
}

const NEXT_STAGE_MAP: Partial<Record<DealStage, DealStage>> = {
  new: DealStage.qualified,
  qualified: DealStage.proposal,
  proposal: DealStage.negotiation,
};

export async function bulkAdvanceDeals(
  user: SessionUser,
  dealIds: string[]
): Promise<BulkItemResult[]> {
  if (user.role !== Role.manager) {
    throw new Error("Only managers can perform bulk actions");
  }

  const results: BulkItemResult[] = [];
  for (const id of dealIds) {
    try {
      const deal = await prisma.deal.findFirst({
        where: { id, deletedAt: null },
        select: { id: true, stage: true, stageBeforeClose: true },
      });
      if (!deal) {
        results.push({ id, ok: false, reason: "Deal not found" });
        continue;
      }

      const nextStage = NEXT_STAGE_MAP[deal.stage];
      if (!nextStage) {
        results.push({
          id,
          ok: false,
          reason: `Cannot bulk advance from '${deal.stage}'`,
        });
        continue;
      }

      const check = validateTransition({
        from: deal.stage,
        to: nextStage,
        role: user.role,
        stageBeforeClose: deal.stageBeforeClose,
      });
      if (!check.ok) {
        results.push({ id, ok: false, reason: check.error });
        continue;
      }

      await prisma.$transaction(async (tx) => {
        await tx.deal.update({
          where: { id },
          data: {
            stage: check.nextStage,
            stageBeforeClose: check.stageBeforeClose,
          },
        });
        await tx.dealEvent.create({
          data: {
            dealId: id,
            actorId: user.id,
            eventType: "stage_changed",
            fromStage: deal.stage,
            toStage: check.nextStage,
          },
        });
      });

      results.push({ id, ok: true });
    } catch (err) {
      results.push({
        id,
        ok: false,
        reason: err instanceof Error ? err.message : "Advance failed",
      });
    }
  }

  return results;
}

export async function bulkDeleteDeals(
  user: SessionUser,
  dealIds: string[]
): Promise<BulkItemResult[]> {
  if (user.role !== Role.manager) {
    throw new Error("Only managers can perform bulk actions");
  }

  const results: BulkItemResult[] = [];
  for (const id of dealIds) {
    try {
      await deleteDeal(user, id);
      results.push({ id, ok: true });
    } catch (err) {
      results.push({
        id,
        ok: false,
        reason: err instanceof Error ? err.message : "Delete failed",
      });
    }
  }
  return results;
}

export async function exportOpenDealsCsv(user: SessionUser): Promise<string> {
  const deals = await prisma.deal.findMany({
    where: {
      AND: [
        visibleDealsWhere(user),
        { stage: { notIn: [DealStage.won, DealStage.lost] } },
      ],
    },
    include: {
      company: { select: { name: true } },
    },
    orderBy: { updatedAt: "desc" },
  });

  const escapeCsv = (val: string) =>
    /[",\n]/.test(val) ? `"${val.replace(/"/g, '""')}"` : val;

  const header = "company,stage,value,weighted_value";
  const rows = deals.map((d) => {
    const prob = new Prisma.Decimal(STAGE_PROBABILITY[d.stage]);
    const weighted = d.value.mul(prob).toFixed(2);
    return [
      escapeCsv(d.company.name),
      d.stage,
      d.value.toFixed(2),
      weighted,
    ].join(",");
  });

  return [header, ...rows].join("\n");
}
