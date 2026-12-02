import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/session";
import { getDashboardData } from "@/services/dashboard";

export async function GET() {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const data = await getDashboardData(user);
  return NextResponse.json(data);
}
