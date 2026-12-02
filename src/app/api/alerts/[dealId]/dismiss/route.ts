import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/session";
import { dismissOverdueAlert } from "@/services/alerts";

export async function POST(
  _req: Request,
  { params }: { params: Promise<{ dealId: string }> }
) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { dealId } = await params;
  try {
    const dismissal = await dismissOverdueAlert(user, dealId);
    return NextResponse.json({ dismissal });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Dismiss failed" },
      { status: 403 }
    );
  }
}
