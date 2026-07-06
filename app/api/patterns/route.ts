import { NextResponse } from "next/server";
import { getDb } from "@/lib/server/mongodb";
import { getSessionUser } from "@/lib/server/auth";
import { serializeDocument, withoutMongoId } from "@/lib/server/serialize";
import { PatternNote } from "@/lib/types";

export async function GET() {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const db = await getDb();
  const patterns = await db.collection("patterns").find({ userId: user.id }).sort({ updatedAt: -1 }).toArray();
  return NextResponse.json({ patterns: patterns.map(serializeDocument) });
}

export async function POST(request: Request) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const db = await getDb();
  const pattern = withoutMongoId(await request.json()) as PatternNote & { createdAt?: string };
  const now = new Date().toISOString();
  const document = {
    ...pattern,
    userId: user.id,
    createdAt: pattern.createdAt ?? now,
    updatedAt: now
  };
  await db.collection("patterns").updateOne(
    { id: document.id, userId: user.id },
    { $set: document },
    { upsert: true }
  );
  return NextResponse.json({ pattern: document });
}
