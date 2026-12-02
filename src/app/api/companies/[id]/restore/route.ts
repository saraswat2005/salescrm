import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/session";
import { restoreCompany } from "@/services/companies";

export async function POST(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await params;
  try {
    const company = await restoreCompany(user, id);
    return NextResponse.json({ company });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to restore company" },
      { status: 400 }
    );
  }
}
