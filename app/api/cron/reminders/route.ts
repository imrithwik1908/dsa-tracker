import { NextResponse } from "next/server";
import { getDb } from "@/lib/server/mongodb";
import { serializeDocument } from "@/lib/server/serialize";
import { getLearningInsights, toTenPointConfidence } from "@/lib/insights";
import { getProgressFromProblems } from "@/lib/progress";
import { PatternNote, Problem } from "@/lib/types";

export async function GET(request: Request) {
  const configuredSecret = process.env.CRON_SECRET;
  const providedSecret = request.headers.get("authorization")?.replace("Bearer ", "");

  if (configuredSecret && providedSecret !== configuredSecret) {
    return NextResponse.json({ error: "Unauthorized cron request." }, { status: 401 });
  }

  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    return NextResponse.json({
      sent: 0,
      message: "Cron checked reminders, but RESEND_API_KEY is not configured."
    });
  }

  const db = await getDb();
  const users = await db.collection("users").find({ "profile.reminderCadence": { $ne: "off" } }).toArray();
  const now = new Date();
  const dateKey = now.toISOString().slice(0, 10);
  const slot = now.getHours() < 12 ? "morning" : "evening";
  let sent = 0;

  for (const user of users) {
    const cadence = user.profile?.reminderCadence ?? "daily";
    if (cadence === "daily" && slot === "evening") continue;

    const userId = user._id.toString();
    const sendKey = `${userId}:${dateKey}:${cadence === "twice-daily" ? slot : "daily"}`;
    const alreadySent = await db.collection("reminder_sends").findOne({ key: sendKey });
    if (alreadySent) continue;

    const [problemDocs, patternDocs] = await Promise.all([
      db.collection("problems").find({ userId }).sort({ updatedAt: -1 }).toArray(),
      db.collection("patterns").find({ userId }).sort({ updatedAt: -1 }).toArray()
    ]);

    const problems = problemDocs.map(serializeDocument) as unknown as Problem[];
    const patterns = patternDocs.map(serializeDocument) as unknown as PatternNote[];
    const dailyGoalCount = user.profile?.dailyGoalCount ?? 1;
    const progress = getProgressFromProblems(problems, dailyGoalCount);
    const insights = getLearningInsights(problems, patterns, progress);
    const queue = [
      ...insights.overdue,
      ...insights.due.filter((problem) => !insights.overdue.some((item) => item.id === problem.id)),
      ...insights.lowConfidence.filter((problem) => !insights.due.some((item) => item.id === problem.id)),
      ...insights.soon
    ].slice(0, 8);
    const solvedToday = getSolvedToday(problems);
    const ringComplete = solvedToday >= dailyGoalCount;

    if (!queue.length && ringComplete) continue;

    const email = user.profile?.reminderEmail ?? "sairithwikreddy.chirra@gmail.com";
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        from: process.env.REMINDER_EMAIL_FROM ?? "DSA Journey <onboarding@resend.dev>",
        to: email,
        subject: queue.length
          ? `DSA Journey: ${queue.length} review reminder${queue.length === 1 ? "" : "s"}`
          : "DSA Journey: finish today’s streak ring",
        html: buildCronHtml(user.username, queue, solvedToday, dailyGoalCount, progress.streak, insights.topicOfDay.name),
        text: buildCronText(queue, solvedToday, dailyGoalCount, progress.streak, insights.topicOfDay.name)
      })
    });

    if (response.ok) {
      await db.collection("reminder_sends").insertOne({
        key: sendKey,
        userId,
        sentAt: now.toISOString(),
        dateKey,
        slot,
        queueCount: queue.length,
        solvedToday,
        dailyGoalCount
      });
      sent += 1;
    }
  }

  return NextResponse.json({ sent, checked: users.length });
}

function buildCronText(queue: Problem[], solvedToday: number, dailyGoalCount: number, streak: number, topicOfDay: string) {
  return [
    `Daily ring: ${solvedToday}/${dailyGoalCount}`,
    `Current streak: ${streak} days`,
    `Topic of the day: ${topicOfDay}`,
    "",
    queue.length ? "Review queue:" : "No review queue. Finish the daily ring if it is still incomplete.",
    ...queue.map((problem, index) => `${index + 1}. ${problem.title} - ${problem.difficulty}, confidence ${toTenPointConfidence(problem.confidence)}/10`)
  ].join("\n");
}

function buildCronHtml(username: string, queue: Problem[], solvedToday: number, dailyGoalCount: number, streak: number, topicOfDay: string) {
  const progress = Math.min(100, Math.round((solvedToday / Math.max(dailyGoalCount, 1)) * 100));
  const rows = queue.length
    ? queue.map((problem) => `
      <div style="border-top:1px solid rgba(255,255,255,0.12);padding:16px 0;">
        <div style="font-weight:700;color:#fff;font-size:17px;">${escapeHtml(problem.title)}</div>
        <div style="margin-top:6px;color:rgba(255,255,255,0.55);font-size:13px;">${problem.difficulty} · confidence ${toTenPointConfidence(problem.confidence)}/10 · next ${problem.nextRevisionDate ?? "unscheduled"}</div>
      </div>
    `).join("")
    : `<div style="border-top:1px solid rgba(255,255,255,0.12);padding:16px 0;color:rgba(255,255,255,0.62);">No review queue right now. Complete the daily ring to protect the streak.</div>`;

  return `
    <div style="margin:0;background:#050505;padding:30px;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Arial,sans-serif;color:#fff;">
      <div style="max-width:680px;margin:0 auto;border:1px solid rgba(255,255,255,0.12);border-radius:28px;background:linear-gradient(145deg,rgba(255,255,255,0.08),rgba(255,255,255,0.02));padding:30px;">
        <div style="letter-spacing:.18em;text-transform:uppercase;color:rgba(255,255,255,.42);font-size:12px;">DSA Journey automatic reminder</div>
        <h1 style="margin:18px 0 0;font-size:32px;line-height:1.05;">@${escapeHtml(username)}, today’s ring is ${progress}% complete.</h1>
        <p style="margin:14px 0 0;color:rgba(255,255,255,.62);line-height:1.6;">${solvedToday}/${dailyGoalCount} solved today · ${streak} day streak · topic focus: ${escapeHtml(topicOfDay)}</p>
        <div style="margin:24px 0;height:10px;border-radius:99px;background:rgba(255,255,255,.1);overflow:hidden;">
          <div style="height:10px;width:${progress}%;background:#9bd8b4;border-radius:99px;"></div>
        </div>
        ${rows}
      </div>
    </div>
  `;
}

function getSolvedToday(problems: Problem[]) {
  const today = new Date().toISOString().slice(0, 10);
  return problems.filter((problem) => ["Solved", "Mastered"].includes(problem.status) && (problem.lastSolvedDate ?? problem.updatedAt?.slice(0, 10)) === today).length;
}

function escapeHtml(value: string) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}
