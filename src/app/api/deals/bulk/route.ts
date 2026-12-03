import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/session";
import {
  bulkAdvanceDeals,
  bulkDeleteDeals,
  bulkReassignDeals,
} from "@/services/bulk";

export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json().catch(() => null);
  const action = body?.action;
  const dealIds = Array.isArray(body?.dealIds)
    ? body.dealIds.filter((id: unknown): id is string => typeof id === "string")
    : [];

  try {
    if (action === "reassign") {
      const results = await bulkReassignDeals(
        user,
        dealIds,
        typeof body?.newOwnerId === "string" ? body.newOwnerId : ""
      );
      return NextResponse.json({ results });
    }
    if (action === "advance") {
      const results = await bulkAdvanceDeals(user, dealIds);
      return NextResponse.json({ results });
    }
    if (action === "delete") {
      const results = await bulkDeleteDeals(user, dealIds);
      return NextResponse.json({ results });
    }
    return NextResponse.json({ error: "Invalid bulk action" }, { status: 400 });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Bulk action failed" },
      { status: 403 }
    );
  }
}
