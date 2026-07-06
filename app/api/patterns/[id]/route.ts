import { NextResponse } from "next/server";
import { getDb } from "@/lib/server/mongodb";
import { getSessionUser } from "@/lib/server/auth";
import { withoutMongoId } from "@/lib/server/serialize";
import { PatternNote } from "@/lib/types";

export async function PUT(request: Request, { params }: { params: { id: string } }) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const db = await getDb();
  const pattern = withoutMongoId(await request.json()) as PatternNote;
  const updated = {
    ...pattern,
    id: params.id,
    userId: user.id,
    updatedAt: new Date().toISOString()
  };
  await db.collection("patterns").updateOne(
    { id: params.id, userId: user.id },
    { $set: updated },
    { upsert: true }
  );
  return NextResponse.json({ pattern: updated });
}

export async function DELETE(_request: Request, { params }: { params: { id: string } }) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const db = await getDb();
  await db.collection("patterns").deleteOne({ id: params.id, userId: user.id });
  return NextResponse.json({ ok: true });
}
