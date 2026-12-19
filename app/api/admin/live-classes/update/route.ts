
import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { jwtVerify } from "jose";
import pool from "@/lib/db";

export async function POST(request: Request) {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get("admin_session")?.value;

    if (!token) {
      return NextResponse.redirect(
        new URL("/admin/login", request.url)
      );
    }

    const secret = process.env.SESSION_SECRET;

    if (!secret) {
      return NextResponse.redirect(
        new URL("/admin/login", request.url)
      );
    }

    const secretKey = new TextEncoder().encode(secret);
    const { payload } = await jwtVerify(token, secretKey);

    if (payload.role !== "admin" || !payload.sub) {
      return NextResponse.redirect(
        new URL("/admin/login", request.url)
      );
    }

    const formData = await request.formData();

    const classId = Number(formData.get("classId"));
    const courseId = Number(formData.get("courseId"));
    const title = String(formData.get("title") || "").trim();
    const description = String(formData.get("description") || "").trim();
    const meetingUrl = String(formData.get("meetingUrl") || "").trim();
    const scheduledAt = String(formData.get("scheduledAt") || "").trim();
    const durationMinutes = Number(formData.get("durationMinutes"));

    if (
      !Number.isInteger(classId) ||
      classId <= 0 ||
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

    try {
      meeting = new URL(meetingUrl);
    } catch {
      return NextResponse.redirect(
        new URL("/admin/live-classes?error=meeting-link", request.url)
      );
    }

    const hostname = meeting.hostname.toLowerCase();

    const validMeetingHost =
      hostname === "meet.google.com" ||
      hostname === "zoom.us" ||
      hostname.endsWith(".zoom.us");

    if (meeting.protocol !== "https:" || !validMeetingHost) {
      return NextResponse.redirect(
        new URL("/admin/live-classes?error=meeting-link", request.url)
      );
    }

    const parsedDate = new Date(`${scheduledAt}:00+05:30`);

    if (Number.isNaN(parsedDate.getTime())) {
      return NextResponse.redirect(
        new URL("/admin/live-classes?error=date", request.url)
      );
    }

    const courseResult = await pool.query(
      "SELECT id FROM courses WHERE id = $1",
      [courseId]
    );

    if (courseResult.rows.length === 0) {
      return NextResponse.redirect(
        new URL("/admin/live-classes?error=course", request.url)
      );
    }

    const updateResult = await pool.query(
      `UPDATE live_classes
       SET course_id = $1,
           title = $2,
           description = $3,
           meeting_url = $4,
           scheduled_at = $5,
           duration_minutes = $6
       WHERE id = $7
       RETURNING id`,
      [
        courseId,
        title,
        description || null,
        meetingUrl,
        parsedDate,
        durationMinutes,
        classId,
      ]
    );

    if (updateResult.rows.length === 0) {
      return NextResponse.redirect(
        new URL("/admin/live-classes?error=not-found", request.url)
      );
    }

    return NextResponse.redirect(
      new URL("/admin/live-classes?updated=success", request.url)
    );
  } catch (error) {
    console.error("Update live class error:", error);

    return NextResponse.redirect(
      new URL("/admin/live-classes?error=update", request.url)
    );
  }
}
