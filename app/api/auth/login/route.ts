import bcrypt from "bcryptjs";
import { NextResponse } from "next/server";
import { createSession } from "@/lib/server/auth";
import { getDb } from "@/lib/server/mongodb";

export async function POST(request: Request) {
  const { username, password } = await request.json();
  const normalizedUsername = String(username ?? "").trim().toLowerCase();

  const db = await getDb();
  const user = await db.collection("users").findOne({ username: normalizedUsername });
  if (!user) {
    return NextResponse.json({ error: "Invalid username or password." }, { status: 401 });
  }

  const isValid = await bcrypt.compare(String(password ?? ""), user.passwordHash);
  if (!isValid) {
    return NextResponse.json({ error: "Invalid username or password." }, { status: 401 });
  }

  await createSession({ id: user._id.toString(), username: user.username });

  return NextResponse.json({
    user: {
      id: user._id.toString(),
      username: user.username,
      profile: {
        displayName: user.profile?.displayName,
        dailyGoalMinutes: user.profile?.dailyGoalMinutes ?? 45,
        dailyGoalCount: user.profile?.dailyGoalCount ?? 1,
        reminderEmail: user.profile?.reminderEmail ?? "sairithwikreddy.chirra@gmail.com",
        reminderCadence: user.profile?.reminderCadence ?? "daily"
      }
    }
  });
}
