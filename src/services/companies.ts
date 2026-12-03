import { Role } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { SessionUser } from "@/services/auth";
import { visibleCompaniesWhere, visibleDealsWhere } from "@/services/permissions";

export async function listCompanies(
  user: SessionUser,
  options: { includeArchived?: boolean } = {}
) {
  return prisma.company.findMany({
    where: {
      AND: [
        visibleCompaniesWhere(user),
        options.includeArchived ? {} : { archivedAt: null },
      ],
    },
    orderBy: { name: "asc" },
  });
}

export async function getCompanyById(user: SessionUser, id: string) {
  return prisma.company.findFirst({
    where: {
      AND: [{ id }, visibleCompaniesWhere(user)],
    },
    include: {
      deals: {
        where: visibleDealsWhere(user),
        include: {
          owner: { select: { id: true, name: true, email: true } },
        },
        orderBy: { updatedAt: "desc" },
      },
    },
  });
}

export async function createCompany(
  user: SessionUser,
  data: {
    name: string;
    industry?: string | null;
    website?: string | null;
    ownerId?: string;
  }
) {
  const name = data.name.trim();
  if (!name) throw new Error("Company name is required");

  let ownerId = user.id;
  if (user.role === Role.manager && data.ownerId) {
    const owner = await prisma.user.findFirst({
      where: { id: data.ownerId, role: Role.rep },
      select: { id: true },
    });
    if (!owner) throw new Error("Company owner must be a sales rep");
    ownerId = owner.id;
  }

  return prisma.company.create({
    data: {
      name,
      ownerId,
      industry: data.industry?.trim() || null,
      website: data.website?.trim() || null,
    },
  });
}

export async function updateCompany(
  user: SessionUser,
  id: string,
  data: { name?: string; industry?: string | null; website?: string | null }
) {
  const existing = await prisma.company.findFirst({
    where: { AND: [{ id }, visibleCompaniesWhere(user)] },
  });
  if (!existing) throw new Error("Company not found or access denied");

  return prisma.company.update({
    where: { id },
    data: {
      ...(data.name !== undefined ? { name: data.name.trim() } : {}),
      ...(data.industry !== undefined
        ? { industry: data.industry?.trim() || null }
        : {}),
      ...(data.website !== undefined
        ? { website: data.website?.trim() || null }
        : {}),
    },
  });
}

export async function archiveCompany(user: SessionUser, id: string) {
  const existing = await prisma.company.findFirst({
    where: { AND: [{ id }, visibleCompaniesWhere(user)] },
  });
  if (!existing) throw new Error("Company not found or access denied");

  return prisma.company.update({
    where: { id },
    data: { archivedAt: new Date() },
  });
}

export async function restoreCompany(user: SessionUser, id: string) {
  const existing = await prisma.company.findFirst({
    where: { AND: [{ id }, visibleCompaniesWhere(user)] },
  });
  if (!existing) throw new Error("Company not found or access denied");

  return prisma.company.update({
    where: { id },
    data: { archivedAt: null },
  });
}
