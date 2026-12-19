
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { jwtVerify } from "jose";
import { NextResponse } from "next/server";
import pool from "@/lib/db";

export async function POST(request: Request) {
  const cookieStore = await cookies();
  const token = cookieStore.get("admin_session")?.value;

  if (!token) {
    redirect("/admin/login");
  }

  const secret = process.env.SESSION_SECRET;

  if (!secret) {
    redirect("/admin/login");
  }

  try {
    const secretKey = new TextEncoder().encode(secret);
    const { payload } = await jwtVerify(token, secretKey);

    if (payload.role !== "admin" || !payload.sub) {
      redirect("/admin/login");
    }
  } catch {
    redirect("/admin/login");
  }

  const formData = await request.formData();

  const courseId = Number(formData.get("courseId"));
  const title = String(formData.get("title") || "").trim();
  const description = String(formData.get("description") || "").trim();
  const meetingUrl = String(formData.get("meetingUrl") || "").trim();
  const scheduledAt = String(formData.get("scheduledAt") || "");
  const durationMinutes = Number(formData.get("durationMinutes"));

  if (
    !Number.isInteger(courseId) ||
    courseId <= 0 ||
    !title ||
    title.length > 200 ||
    !scheduledAt ||
    !Number.isInteger(durationMinutes) ||
    durationMinutes < 1 ||
    durationMinutes > 600
  ) {
    return NextResponse.redirect(
      new URL("/admin/live-classes?error=invalid", request.url)
    );
  }

  let meeting: URL;
  let scheduledDate: Date;

  try {
    meeting = new URL(meetingUrl);
    scheduledDate = new Date(`${scheduledAt}:00+05:30`);

    const validHost =
      meeting.hostname === "meet.google.com" ||
      meeting.hostname === "zoom.us" ||
      meeting.hostname.endsWith(".zoom.us");

    if (
      meeting.protocol !== "https:" ||
      !validHost ||
      Number.isNaN(scheduledDate.getTime())
    ) {
      throw new Error("Invalid meeting details");
    }
  } catch {
    return NextResponse.redirect(
      new URL("/admin/live-classes?error=invalid", request.url)
    );
  }

  try {
    const courseResult = await pool.query(
      "SELECT id FROM courses WHERE id = $1",
      [courseId]
    );

    if (courseResult.rows.length === 0) {
      return NextResponse.redirect(
        new URL("/admin/live-classes?error=course", request.url)
      );
    }

    await pool.query(
      `INSERT INTO live_classes
       (course_id, title, description, meeting_url, scheduled_at, duration_minutes)
       VALUES ($1, $2, $3, $4, $5, $6)`,
      [
        courseId,
        title,
        description || null,
        meeting.toString(),
        scheduledDate,
        durationMinutes,
      ]
    );

    return NextResponse.redirect(
      new URL("/admin/live-classes?created=success", request.url)
    );
  } catch (error) {
    console.error("Live class creation error:", error);

    return NextResponse.redirect(
      new URL("/admin/live-classes?error=server", request.url)
    );
  }
}
