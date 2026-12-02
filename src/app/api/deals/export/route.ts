import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/session";
import { exportOpenDealsCsv } from "@/services/bulk";

export async function GET() {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const csv = await exportOpenDealsCsv(user);
  return new NextResponse(csv, {
    status: 200,
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": 'attachment; filename="open-deals.csv"',
    },
  });
}
