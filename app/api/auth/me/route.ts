import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/server/auth";
import { getDb } from "@/lib/server/mongodb";
import { ObjectId } from "mongodb";

export async function GET() {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ user: null });

  const db = await getDb();
  const document = ObjectId.isValid(user.id)
    ? await db.collection("users").findOne({ _id: new ObjectId(user.id) })
    : null;

  return NextResponse.json({
    user: {
      ...user,
      profile: {
        displayName: document?.profile?.displayName,
        dailyGoalMinutes: document?.profile?.dailyGoalMinutes ?? 45,
        dailyGoalCount: document?.profile?.dailyGoalCount ?? 1,
        reminderEmail: document?.profile?.reminderEmail ?? "sairithwikreddy.chirra@gmail.com",
        reminderCadence: document?.profile?.reminderCadence ?? "daily"
      }
    }
  });
}
