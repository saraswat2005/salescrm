import { DealStage, Prisma, Role } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { SessionUser } from "@/services/auth";
import { STAGE_PROBABILITY } from "@/services/deal-transitions";
import { visibleDealsWhere } from "@/services/permissions";

export async function getDashboardData(user: SessionUser) {
  const visibility = visibleDealsWhere(user);
  const now = new Date();
  const startOfMonth = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1));
  const eightWeeksAgo = new Date(now.getTime() - 56 * 24 * 60 * 60 * 1000);

  const [byStageRaw, byOwnerRaw, wonThisMonth, lostThisMonth] = await Promise.all([
    prisma.deal.groupBy({
      by: ["stage"],
      where: visibility,
      _count: { _all: true },
      _sum: { value: true },
    }),
    prisma.deal.groupBy({
      by: ["ownerId"],
      where: {
        AND: [visibility, { stage: { notIn: [DealStage.won, DealStage.lost] } }],
      },
      _count: { _all: true },
      _sum: { value: true },
    }),
    prisma.deal.aggregate({
      where: {
        AND: [visibility, { stage: DealStage.won }, { updatedAt: { gte: startOfMonth } }],
      },
      _count: { _all: true },
      _sum: { value: true },
    }),
    prisma.deal.aggregate({
      where: {
        AND: [visibility, { stage: DealStage.lost }, { updatedAt: { gte: startOfMonth } }],
      },
      _count: { _all: true },
      _sum: { value: true },
    }),
  ]);

  const ownerIds = byOwnerRaw.map((r) => r.ownerId);
  const owners = ownerIds.length
    ? await prisma.user.findMany({
        where: { id: { in: ownerIds } },
        select: { id: true, name: true },
      })
    : [];
  const ownerMap = new Map(owners.map((o) => [o.id, o.name]));

  let openDealsCount = 0;
  let openPipeline = new Prisma.Decimal(0);
  let weightedPipeline = new Prisma.Decimal(0);

  const byStage = byStageRaw.map((row) => {
    const sum = row._sum.value ?? new Prisma.Decimal(0);
    if (row.stage !== DealStage.won && row.stage !== DealStage.lost) {
      openDealsCount += row._count._all;
      openPipeline = openPipeline.add(sum);
      weightedPipeline = weightedPipeline.add(
        sum.mul(new Prisma.Decimal(STAGE_PROBABILITY[row.stage]))
      );
    }
    return {
      stage: row.stage,
      count: row._count._all,
      value: sum.toFixed(2),
    };
  });

  const byOwner = byOwnerRaw.map((row) => ({
    ownerId: row.ownerId,
    ownerName: ownerMap.get(row.ownerId) ?? "Unknown",
    count: row._count._all,
    value: (row._sum.value ?? new Prisma.Decimal(0)).toFixed(2),
  }));

  // Won per week for last 8 weeks via SQL aggregate
  const visibilitySql =
    user.role === Role.manager
      ? Prisma.sql`TRUE`
      : Prisma.sql`(d.owner_id = ${user.id} OR EXISTS (SELECT 1 FROM deal_collaborators dc WHERE dc.deal_id = d.id AND dc.user_id = ${user.id}))`;

  const wonPerWeek = await prisma.$queryRaw<
    { week: Date; count: bigint; total_value: Prisma.Decimal }[]
  >`
    SELECT date_trunc('week', d.updated_at) AS week,
           COUNT(*)::bigint AS count,
           COALESCE(SUM(d.value), 0) AS total_value
    FROM deals d
    WHERE d.stage = 'won'
      AND d.deleted_at IS NULL
      AND d.updated_at >= ${eightWeeksAgo}
      AND ${visibilitySql}
    GROUP BY week
    ORDER BY week ASC
  `;

  return {
    openDealsCount,
    openPipeline: openPipeline.toFixed(2),
    weightedPipeline: weightedPipeline.toFixed(2),
    wonThisMonth: {
      count: wonThisMonth._count._all,
      value: (wonThisMonth._sum.value ?? new Prisma.Decimal(0)).toFixed(2),
    },
    lostThisMonth: {
      count: lostThisMonth._count._all,
      value: (lostThisMonth._sum.value ?? new Prisma.Decimal(0)).toFixed(2),
    },
    byStage,
    byOwner,
    wonPerWeek: wonPerWeek.map((w) => ({
      week: w.week.toISOString().slice(0, 10),
      count: Number(w.count),
      value: w.total_value.toString(),
    })),
  };
}
