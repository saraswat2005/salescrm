import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/session";
import { addNote } from "@/services/deals";

export async function POST(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await params;
  const body = await req.json().catch(() => null);
  const text = typeof body?.text === "string" ? body.text : "";

  try {
    const event = await addNote(user, id, text);
    return NextResponse.json({ event }, { status: 201 });
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Failed to add note";
    const status = msg.includes("access denied") ? 403 : 400;
    return NextResponse.json({ error: msg }, { status });
  }
}
