import bcrypt from "bcryptjs";
import { NextResponse } from "next/server";
import { getDb } from "@/lib/server/mongodb";
import { createSession } from "@/lib/server/auth";
import { mockPatterns, mockProblems } from "@/lib/mock-data";

export async function POST(request: Request) {
  const {
    username,
    password,
    displayName,
    experienceLevel,
    interviewTimeline,
    dailyGoalMinutes,
    targetCompanies,
    useStarterData
  } = await request.json();
  const normalizedUsername = String(username ?? "").trim().toLowerCase();

  if (!normalizedUsername || String(password ?? "").length < 6) {
    return NextResponse.json({ error: "Username and 6+ character password are required." }, { status: 400 });
  }

  const db = await getDb();
  const existing = await db.collection("users").findOne({ username: normalizedUsername });
  if (existing) {
    return NextResponse.json({ error: "That username is already taken." }, { status: 409 });
  }

  const passwordHash = await bcrypt.hash(password, 12);
  const now = new Date().toISOString();
  const result = await db.collection("users").insertOne({
    username: normalizedUsername,
    passwordHash,
    profile: {
      displayName: String(displayName ?? "").trim(),
      experienceLevel: String(experienceLevel ?? "beginner"),
      interviewTimeline: String(interviewTimeline ?? "not-set"),
      dailyGoalMinutes: Number(dailyGoalMinutes ?? 45),
      dailyGoalCount: 1,
      reminderEmail: "sairithwikreddy.chirra@gmail.com",
      reminderCadence: "daily",
      targetCompanies: String(targetCompanies ?? "")
        .split(",")
        .map((company) => company.trim())
        .filter(Boolean)
    },
    createdAt: now,
    updatedAt: now
  });

  const userId = result.insertedId.toString();
  if (useStarterData === true) {
    await db.collection("problems").insertMany(
      mockProblems.map((problem) => ({ ...problem, userId, createdAt: problem.createdAt, updatedAt: problem.updatedAt }))
    );
    await db.collection("patterns").insertMany(
      mockPatterns.map((pattern) => ({ ...pattern, userId, createdAt: now, updatedAt: now }))
    );
  }

  await createSession({ id: userId, username: normalizedUsername });

  return NextResponse.json({
    user: {
      id: userId,
      username: normalizedUsername,
      profile: {
        displayName: String(displayName ?? "").trim(),
        dailyGoalMinutes: Number(dailyGoalMinutes ?? 45),
        dailyGoalCount: 1,
        reminderEmail: "sairithwikreddy.chirra@gmail.com",
        reminderCadence: "daily"
      }
    }
  });
}
