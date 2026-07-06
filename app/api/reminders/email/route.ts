import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/server/auth";
import { getDb } from "@/lib/server/mongodb";
import { serializeDocument } from "@/lib/server/serialize";
import { getLearningInsights, toTenPointConfidence } from "@/lib/insights";
import { getProgressFromProblems } from "@/lib/progress";
import { PatternNote, Problem } from "@/lib/types";

const defaultReminderEmail = "sairithwikreddy.chirra@gmail.com";

export async function POST(request: Request) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await request.json().catch(() => ({}));
  const email = typeof body.email === "string" && body.email.includes("@")
    ? body.email
    : defaultReminderEmail;

  const db = await getDb();
  const [problemDocs, patternDocs] = await Promise.all([
    db.collection("problems").find({ userId: user.id }).sort({ updatedAt: -1 }).toArray(),
    db.collection("patterns").find({ userId: user.id }).sort({ updatedAt: -1 }).toArray()
  ]);

  const problems = problemDocs.map(serializeDocument) as unknown as Problem[];
  const patterns = patternDocs.map(serializeDocument) as unknown as PatternNote[];
  const progress = getProgressFromProblems(problems);
  const insights = getLearningInsights(problems, patterns, progress);
  const queue = [
    ...insights.overdue,
    ...insights.due.filter((problem) => !insights.overdue.some((item) => item.id === problem.id)),
    ...insights.lowConfidence.filter((problem) => !insights.due.some((item) => item.id === problem.id)),
    ...insights.soon
  ].slice(0, 8);

  const subject = queue.length
    ? `DSA Journey: ${queue.length} review reminder${queue.length === 1 ? "" : "s"}`
    : "DSA Journey: your revision queue is clear";
  const html = buildReminderHtml(user.username, queue, insights.topicOfDay.name, insights.readinessScore);
  const text = buildReminderText(queue, insights.topicOfDay.name, insights.readinessScore);

  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.REMINDER_EMAIL_FROM ?? "DSA Journey <onboarding@resend.dev>";

  if (!apiKey) {
    return NextResponse.json({
      sent: false,
      message: "Reminder digest is ready, but RESEND_API_KEY is not configured yet. Add it to .env.local to send real email.",
      preview: { to: email, subject, text }
    });
  }

  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      from,
      to: email,
      subject,
      html,
      text
    })
  });

  if (!response.ok) {
    const errorText = await response.text();
    return NextResponse.json(
      { error: `Email provider rejected the reminder: ${errorText}` },
      { status: 502 }
    );
  }

  return NextResponse.json({
    sent: true,
    message: `Reminder email sent to ${email}.`
  });
}

function buildReminderText(queue: Problem[], topicOfDay: string, readinessScore: number) {
  if (!queue.length) {
    return `Your revision queue is clear.\n\nTopic of the day: ${topicOfDay}\nReadiness: ${readinessScore}%`;
  }

  return [
    "Your DSA Journey review queue:",
    "",
    ...queue.map((problem, index) => (
      `${index + 1}. ${problem.title} - ${problem.difficulty}, confidence ${toTenPointConfidence(problem.confidence)}/10, next review ${problem.nextRevisionDate ?? "not scheduled"}`
    )),
    "",
    `Topic of the day: ${topicOfDay}`,
    `Readiness: ${readinessScore}%`
  ].join("\n");
}

function buildReminderHtml(username: string, queue: Problem[], topicOfDay: string, readinessScore: number) {
  const rows = queue.length
    ? queue.map((problem, index) => `
      <tr>
        <td style="padding:16px 0;border-top:1px solid rgba(255,255,255,0.12);color:#8fb7ff;font-weight:700;">${String(index + 1).padStart(2, "0")}</td>
        <td style="padding:16px 0;border-top:1px solid rgba(255,255,255,0.12);">
          <div style="font-size:18px;font-weight:700;color:#ffffff;">${escapeHtml(problem.title)}</div>
          <div style="margin-top:6px;color:rgba(255,255,255,0.58);font-size:13px;">${problem.difficulty} · ${escapeHtml(problem.patterns.join(", ") || problem.topics.join(", ") || "General practice")}</div>
          <div style="margin-top:8px;color:rgba(255,255,255,0.48);font-size:13px;">${escapeHtml(problem.mistakes || problem.hints || problem.notes || "Redo from memory, then compare against your saved reasoning.")}</div>
        </td>
        <td style="padding:16px 0;border-top:1px solid rgba(255,255,255,0.12);text-align:right;color:#e2be7d;font-weight:700;">${toTenPointConfidence(problem.confidence)}/10</td>
      </tr>
    `).join("")
    : `<tr><td style="padding:22px 0;color:rgba(255,255,255,0.68);">Your revision queue is clear today. Use the space for one clean pattern refresh.</td></tr>`;

  return `
    <div style="margin:0;background:#050505;padding:32px;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Arial,sans-serif;color:#ffffff;">
      <div style="max-width:680px;margin:0 auto;border:1px solid rgba(255,255,255,0.12);border-radius:28px;background:linear-gradient(145deg,rgba(255,255,255,0.08),rgba(255,255,255,0.02));overflow:hidden;">
        <div style="padding:32px 32px 20px;">
          <div style="letter-spacing:0.18em;text-transform:uppercase;color:rgba(255,255,255,0.42);font-size:12px;">DSA Journey</div>
          <h1 style="margin:18px 0 0;font-size:34px;line-height:1.05;">Review queue for @${escapeHtml(username)}</h1>
          <p style="margin:14px 0 0;color:rgba(255,255,255,0.62);line-height:1.6;">Redo the shaky problems first. Confidence below 8/10 is the signal, not a failure.</p>
        </div>
        <div style="display:flex;gap:12px;padding:0 32px 26px;flex-wrap:wrap;">
          <div style="border:1px solid rgba(143,183,255,0.24);border-radius:18px;padding:14px 16px;background:rgba(143,183,255,0.09);">
            <div style="font-size:12px;color:rgba(255,255,255,0.5);">Topic of the day</div>
            <div style="margin-top:4px;font-weight:700;color:#8fb7ff;">${escapeHtml(topicOfDay)}</div>
          </div>
          <div style="border:1px solid rgba(155,216,180,0.24);border-radius:18px;padding:14px 16px;background:rgba(155,216,180,0.09);">
            <div style="font-size:12px;color:rgba(255,255,255,0.5);">Readiness</div>
            <div style="margin-top:4px;font-weight:700;color:#9bd8b4;">${readinessScore}%</div>
          </div>
        </div>
        <table style="width:100%;border-collapse:collapse;padding:0 32px;display:block;">
          <tbody style="display:table;width:100%;">
            ${rows}
          </tbody>
        </table>
        <div style="padding:24px 32px 32px;color:rgba(255,255,255,0.46);font-size:13px;line-height:1.6;">
          Sent by your private DSA Journey workspace. Log the redo, update the confidence, and let the next reminder get smarter.
        </div>
      </div>
    </div>
  `;
}

function escapeHtml(value: string) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}
