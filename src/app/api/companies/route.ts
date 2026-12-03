import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/session";
import { createCompany, listCompanies } from "@/services/companies";

export async function GET(req: Request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { searchParams } = new URL(req.url);
  const includeArchived = searchParams.get("includeArchived") === "true";
  const companies = await listCompanies(user, { includeArchived });
  return NextResponse.json({ companies });
}

export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json().catch(() => null);
  try {
    const company = await createCompany(user, {
      name: body?.name ?? "",
      industry: body?.industry,
      website: body?.website,
      ownerId: typeof body?.ownerId === "string" ? body.ownerId : undefined,
    });
    return NextResponse.json({ company }, { status: 201 });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to create company" },
      { status: 400 }
    );
  }
}
