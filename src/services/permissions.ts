import { Prisma, Role } from "@prisma/client";
import { SessionUser } from "@/services/auth";

export function visibleDealsWhere(user: SessionUser): Prisma.DealWhereInput {
  if (user.role === Role.manager) {
    return { deletedAt: null };
  }
  return {
    AND: [
      { deletedAt: null },
      {
        OR: [
          { ownerId: user.id },
          { collaborators: { some: { userId: user.id } } },
        ],
      },
    ],
  };
}

export function visibleCompaniesWhere(user: SessionUser): Prisma.CompanyWhereInput {
  if (user.role === Role.manager) {
    return {};
  }
  return {
    OR: [
      { ownerId: user.id },
      { deals: { some: visibleDealsWhere(user) } },
    ],
  };
}

export function canEditDeal(
  user: SessionUser,
  deal: { ownerId: string; collaborators?: { userId: string }[] }
): boolean {
  if (user.role === Role.manager) return true;
  if (deal.ownerId === user.id) return true;
  return deal.collaborators?.some((c) => c.userId === user.id) ?? false;
}

export function canManageCollaborators(
  user: SessionUser,
  deal: { ownerId: string }
): boolean {
  return user.role === Role.manager || deal.ownerId === user.id;
}
