import { DealStage, Prisma, Role } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { SessionUser } from "@/services/auth";
import {
  canEditDeal,
  canManageCollaborators,
  visibleDealsWhere,
} from "@/services/permissions";
import { validateTransition } from "@/services/deal-transitions";

export interface ListDealsQuery {
  search?: string;
  companyId?: string;
  stage?: DealStage;
  ownerId?: string;
  mine?: boolean;
  sortBy?: "value" | "expectedCloseDate" | "updatedAt";
  sortOrder?: "asc" | "desc";
  page?: number;
  pageSize?: number;
}

export async function listDeals(user: SessionUser, query: ListDealsQuery = {}) {
  const page = Math.max(1, query.page ?? 1);
  const pageSize = Math.min(100, Math.max(1, query.pageSize ?? 20));
  const search = query.search?.trim();

  const where: Prisma.DealWhereInput = {
    AND: [
      visibleDealsWhere(user),
      query.mine ? { ownerId: user.id } : {},
      query.companyId ? { companyId: query.companyId } : {},
      query.stage ? { stage: query.stage } : {},
      query.ownerId ? { ownerId: query.ownerId } : {},
      search
        ? {
            OR: [
              { title: { contains: search, mode: "insensitive" } },
              { company: { name: { contains: search, mode: "insensitive" } } },
            ],
          }
        : {},
    ],
  };

  const sortBy = query.sortBy ?? "updatedAt";
  const sortOrder = query.sortOrder ?? "desc";

  const [deals, total] = await Promise.all([
    prisma.deal.findMany({
      where,
      include: {
        company: { select: { id: true, name: true } },
        owner: { select: { id: true, name: true, email: true } },
      },
      orderBy: { [sortBy]: sortOrder },
      skip: (page - 1) * pageSize,
      take: pageSize,
    }),
    prisma.deal.count({ where }),
  ]);

  return { deals, total, page, pageSize };
}

export async function getDealById(user: SessionUser, id: string) {
  return prisma.deal.findFirst({
    where: {
      AND: [{ id }, visibleDealsWhere(user)],
    },
    include: {
      company: true,
      owner: { select: { id: true, name: true, email: true } },
      collaborators: {
        include: { user: { select: { id: true, name: true, email: true } } },
      },
      events: {
        include: { actor: { select: { id: true, name: true, email: true } } },
        orderBy: { createdAt: "desc" },
      },
    },
  });
}

export async function createDeal(
  user: SessionUser,
  input: {
    title: string;
    companyId: string;
    ownerId?: string;
    value: string | number;
    expectedCloseDate?: string | null;
  }
) {
  const title = input.title.trim();
  if (!title) throw new Error("Deal title is required");

  const ownerId =
    user.role === Role.manager && input.ownerId ? input.ownerId : user.id;

  const value = new Prisma.Decimal(input.value);
  if (value.isNegative()) throw new Error("Deal value must be non-negative");

  const expectedCloseDate = input.expectedCloseDate
    ? new Date(input.expectedCloseDate)
    : null;

  return prisma.$transaction(async (tx) => {
    const deal = await tx.deal.create({
      data: {
        title,
        companyId: input.companyId,
        ownerId,
        stage: DealStage.new,
        value,
        expectedCloseDate,
      },
    });

    await tx.dealEvent.create({
      data: {
        dealId: deal.id,
        actorId: user.id,
        eventType: "created",
        toStage: DealStage.new,
      },
    });

    return deal;
  });
}

export async function updateDeal(
  user: SessionUser,
  id: string,
  input: {
    title?: string;
    companyId?: string;
    value?: string | number;
    expectedCloseDate?: string | null;
  }
) {
  const existing = await prisma.deal.findFirst({
    where: { id, deletedAt: null },
    include: { collaborators: { select: { userId: true } } },
  });
  if (!existing || !canEditDeal(user, existing)) {
    throw new Error("Deal not found or access denied");
  }

  return prisma.deal.update({
    where: { id },
    data: {
      ...(input.title !== undefined ? { title: input.title.trim() } : {}),
      ...(input.companyId !== undefined ? { companyId: input.companyId } : {}),
      ...(input.value !== undefined
        ? { value: new Prisma.Decimal(input.value) }
        : {}),
      ...(input.expectedCloseDate !== undefined
        ? {
            expectedCloseDate: input.expectedCloseDate
              ? new Date(input.expectedCloseDate)
              : null,
          }
        : {}),
    },
  });
}

export async function changeDealStage(
  user: SessionUser,
  dealId: string,
  toStage: DealStage,
  reason?: string | null
) {
  const existing = await prisma.deal.findFirst({
    where: { id: dealId, deletedAt: null },
    include: { collaborators: { select: { userId: true } } },
  });
  if (!existing || !canEditDeal(user, existing)) {
    throw new Error("Deal not found or access denied");
  }

  const check = validateTransition({
    from: existing.stage,
    to: toStage,
    role: user.role,
    reason,
    stageBeforeClose: existing.stageBeforeClose,
  });
  if (!check.ok) {
    throw new Error(check.error);
  }

  return prisma.$transaction(async (tx) => {
    const updated = await tx.deal.update({
      where: { id: dealId },
      data: {
        stage: check.nextStage,
        stageBeforeClose: check.stageBeforeClose,
      },
    });

    await tx.dealEvent.create({
      data: {
        dealId,
        actorId: user.id,
        eventType: check.isReopen ? "reopened" : "stage_changed",
        fromStage: existing.stage,
        toStage: check.nextStage,
        reason: reason?.trim() || null,
      },
    });

    return updated;
  });
}

export async function reopenDeal(
  user: SessionUser,
  dealId: string,
  reason?: string | null
) {
  const existing = await prisma.deal.findFirst({
    where: { id: dealId, deletedAt: null },
    include: { collaborators: { select: { userId: true } } },
  });
  if (!existing || !canEditDeal(user, existing)) {
    throw new Error("Deal not found or access denied");
  }

  const target = existing.stageBeforeClose ?? DealStage.negotiation;
  return changeDealStage(user, dealId, target, reason);
}

export async function addCollaborator(
  user: SessionUser,
  dealId: string,
  targetUserId: string
) {
  const deal = await prisma.deal.findFirst({
    where: { id: dealId, deletedAt: null },
  });
  if (!deal || !canManageCollaborators(user, deal)) {
    throw new Error("Only a manager or deal owner can manage collaborators");
  }

  return prisma.dealCollaborator.upsert({
    where: { dealId_userId: { dealId, userId: targetUserId } },
    update: {},
    create: { dealId, userId: targetUserId },
  });
}

export async function removeCollaborator(
  user: SessionUser,
  dealId: string,
  targetUserId: string
) {
  const deal = await prisma.deal.findFirst({
    where: { id: dealId, deletedAt: null },
  });
  if (!deal || !canManageCollaborators(user, deal)) {
    throw new Error("Only a manager or deal owner can manage collaborators");
  }

  await prisma.dealCollaborator.deleteMany({
    where: { dealId, userId: targetUserId },
  });
}

export async function deleteDeal(user: SessionUser, id: string) {
  const existing = await prisma.deal.findFirst({
    where: { id, deletedAt: null },
    include: { collaborators: { select: { userId: true } } },
  });
  if (!existing || !canEditDeal(user, existing)) {
    throw new Error("Deal not found or access denied");
  }

  await prisma.$transaction(async (tx) => {
    await tx.dealEvent.create({
      data: {
        dealId: id,
        actorId: user.id,
        eventType: "deleted",
        fromStage: existing.stage,
      },
    });
    await tx.deal.update({
      where: { id },
      data: { deletedAt: new Date() },
    });
  });
}

export async function addNote(user: SessionUser, dealId: string, text: string) {
  const trimmed = text.trim();
  if (!trimmed) {
    throw new Error("Note text cannot be empty");
  }
  if (trimmed.length > 2000) {
    throw new Error("Note text cannot exceed 2000 characters");
  }

  const deal = await prisma.deal.findFirst({
    where: { id: dealId, deletedAt: null },
    include: { collaborators: { select: { userId: true } } },
  });
  if (!deal || !canEditDeal(user, deal)) {
    throw new Error("Deal not found or access denied");
  }

  return prisma.dealEvent.create({
    data: {
      dealId,
      actorId: user.id,
      eventType: "note",
      metadata: { text: trimmed },
    },
    include: { actor: { select: { id: true, name: true, email: true } } },
  });
}
