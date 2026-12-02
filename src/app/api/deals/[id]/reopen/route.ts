import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/session";
import { reopenDeal } from "@/services/deals";

export async function POST(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await params;
  const body = await req.json().catch(() => null);
  const reason = typeof body?.reason === "string" ? body.reason : null;

  try {
    const deal = await reopenDeal(user, id, reason);
    return NextResponse.json({ deal });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Reopen failed" },
      { status: 400 }
    );
  }
}
