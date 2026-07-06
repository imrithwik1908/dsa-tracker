import { NextResponse } from "next/server";
import { getDb } from "@/lib/server/mongodb";
import { getSessionUser } from "@/lib/server/auth";
import { serializeDocument, withoutMongoId } from "@/lib/server/serialize";
import { Problem } from "@/lib/types";

export async function GET() {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const db = await getDb();
  const problems = await db.collection("problems").find({ userId: user.id }).sort({ updatedAt: -1 }).toArray();
  return NextResponse.json({ problems: problems.map(serializeDocument) });
}

export async function POST(request: Request) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const db = await getDb();
  const problem = withoutMongoId(await request.json()) as Problem & { createdAt?: string };
  const now = new Date().toISOString();
  const document = {
    ...problem,
    userId: user.id,
    createdAt: problem.createdAt ?? now,
    updatedAt: now
  };
  await db.collection("problems").updateOne(
    { id: document.id, userId: user.id },
    { $set: document },
    { upsert: true }
  );
  return NextResponse.json({ problem: document });
}
