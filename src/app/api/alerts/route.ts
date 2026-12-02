import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/session";
import { listOverdueAlerts } from "@/services/alerts";

export async function GET() {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const alerts = await listOverdueAlerts(user);
  return NextResponse.json({ alerts, count: alerts.length });
}
