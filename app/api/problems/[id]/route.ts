import { NextResponse } from "next/server";
import { getDb } from "@/lib/server/mongodb";
import { getSessionUser } from "@/lib/server/auth";
import { withoutMongoId } from "@/lib/server/serialize";
import { Problem } from "@/lib/types";

export async function PUT(request: Request, { params }: { params: { id: string } }) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const db = await getDb();
  const problem = withoutMongoId(await request.json()) as Problem;
  const updated = {
    ...problem,
    id: params.id,
    userId: user.id,
    updatedAt: new Date().toISOString()
  };
  await db.collection("problems").updateOne(
    { id: params.id, userId: user.id },
    { $set: updated },
    { upsert: true }
  );
  return NextResponse.json({ problem: updated });
}

export async function DELETE(_request: Request, { params }: { params: { id: string } }) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const db = await getDb();
  await db.collection("problems").deleteOne({ id: params.id, userId: user.id });
  return NextResponse.json({ ok: true });
}
