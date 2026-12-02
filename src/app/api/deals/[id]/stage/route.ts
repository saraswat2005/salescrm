import { DealStage } from "@prisma/client";
import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/session";
import { changeDealStage } from "@/services/deals";

export async function POST(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await params;
  const body = await req.json().catch(() => null);
  const toStage = body?.toStage as DealStage | undefined;
  const reason = typeof body?.reason === "string" ? body.reason : null;

  if (!toStage || !Object.values(DealStage).includes(toStage)) {
    return NextResponse.json({ error: "Invalid target stage" }, { status: 400 });
  }

  try {
    const deal = await changeDealStage(user, id, toStage, reason);
    return NextResponse.json({ deal });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Stage change failed" },
      { status: 400 }
    );
  }
}
