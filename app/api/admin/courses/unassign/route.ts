
import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import { jwtVerify } from "jose";
import pool from "@/lib/db";

export async function POST(request: NextRequest) {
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

    const studentId = Number(formData.get("studentId"));
    const courseId = Number(formData.get("courseId"));

    if (
      !Number.isInteger(studentId) ||
      studentId <= 0 ||
      !Number.isInteger(courseId) ||
      courseId <= 0
    ) {
      return NextResponse.redirect(
        new URL("/admin/courses/assign", request.url)
      );
    }

    await pool.query(
      `DELETE FROM student_courses
       WHERE student_id = $1
       AND course_id = $2`,
      [studentId, courseId]
    );

    return NextResponse.redirect(
      new URL(`/admin/courses/assign/${studentId}`, request.url)
    );
  } catch (error) {
    console.error("Unassign course error:", error);

    return NextResponse.json(
      { message: "Unable to unassign course." },
      { status: 500 }
    );
  }
}
