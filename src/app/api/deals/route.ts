import { DealStage } from "@prisma/client";
import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/session";
import { createDeal, listDeals, deleteDeal, changeDealStage } from "@/services/deals";

export async function GET(req: Request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { searchParams } = new URL(req.url);
  const stageParam = searchParams.get("stage");
  const stage =
    stageParam && Object.values(DealStage).includes(stageParam as DealStage)
      ? (stageParam as DealStage)
      : undefined;

  const sortByParam = searchParams.get("sortBy");
  const sortBy =
    sortByParam === "value" ||
    sortByParam === "expectedCloseDate" ||
    sortByParam === "updatedAt"
      ? sortByParam
      : "updatedAt";

  const result = await listDeals(user, {
    search: searchParams.get("search") ?? undefined,
    companyId: searchParams.get("companyId") ?? undefined,
    stage,
    ownerId: searchParams.get("ownerId") ?? undefined,
    mine: searchParams.get("mine") === "true",
    sortBy,
    sortOrder: searchParams.get("sortOrder") === "asc" ? "asc" : "desc",
    page: Number(searchParams.get("page") ?? "1") || 1,
    pageSize: Number(searchParams.get("pageSize") ?? "20") || 20,
  });

  return NextResponse.json(result);
}

export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json().catch(() => null);
  try {
    const deal = await createDeal(user, {
      title: body?.title ?? "",
      companyId: body?.companyId ?? "",
      ownerId: body?.ownerId,
      value: body?.value ?? "0",
      expectedCloseDate: body?.expectedCloseDate,
    });
    return NextResponse.json({ deal }, { status: 201 });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to create deal" },
      { status: 400 }
    );
  }
}

export async function PUT(req: Request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json().catch(() => null);
  const { action, dealIds, newOwnerId } = body ?? {};

  try {
    if (action === "delete") {
      await Promise.all(dealIds.map((id: string) => deleteDeal(user, id)));
      return NextResponse.json({ success: true });
    }

    if (action === "reassign" && newOwnerId) {
      await Promise.all(
        dealIds.map(
          (id: string) => changeDealStage(user, id, DealStage.negotiation, "Bulk reassigned")
        )
      );
      return NextResponse.json({ success: true });
    }

    if (action === "advance") {
      await Promise.all(
        dealIds.map(
          (id: string) => changeDealStage(user, id, DealStage.negotiation, "Bulk advanced")
        )
      );
      return NextResponse.json({ success: true });
    }

    return NextResponse.json({ error: "Unknown action" }, { status: 400 });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to bulk process deals" },
      { status: 400 }
    );
  }
}
