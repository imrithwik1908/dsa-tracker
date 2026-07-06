import { NextResponse } from "next/server";
import { ObjectId } from "mongodb";
import { getSessionUser } from "@/lib/server/auth";
import { getDb } from "@/lib/server/mongodb";

export async function PUT(request: Request) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!ObjectId.isValid(user.id)) return NextResponse.json({ error: "Invalid user." }, { status: 400 });

  const body = await request.json().catch(() => ({}));
  const dailyGoalCount = clamp(Number(body.dailyGoalCount ?? 1), 1, 12);
  const dailyGoalMinutes = clamp(Number(body.dailyGoalMinutes ?? 45), 10, 240);
  const reminderEmail = String(body.reminderEmail ?? "sairithwikreddy.chirra@gmail.com").trim();
  const reminderCadence = ["off", "daily", "twice-daily"].includes(String(body.reminderCadence))
    ? String(body.reminderCadence)
    : "daily";

  const db = await getDb();
  const update = {
    "profile.dailyGoalCount": dailyGoalCount,
    "profile.dailyGoalMinutes": dailyGoalMinutes,
    "profile.reminderEmail": reminderEmail,
    "profile.reminderCadence": reminderCadence,
    updatedAt: new Date().toISOString()
  };

  await db.collection("users").updateOne(
    { _id: new ObjectId(user.id) },
    { $set: update }
  );

  return NextResponse.json({
    user: {
      ...user,
      profile: {
        dailyGoalCount,
        dailyGoalMinutes,
        reminderEmail,
        reminderCadence
      }
    }
  });
}

function clamp(value: number, min: number, max: number) {
  if (!Number.isFinite(value)) return min;
  return Math.max(min, Math.min(max, Math.round(value)));
}
