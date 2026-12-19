
import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { jwtVerify } from "jose";
import pool from "@/lib/db";

export async function POST(request: Request) {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get("admin_session")?.value;

    if (!token) {
      return NextResponse.json(
        { success: false, message: "Admin login required." },
        { status: 401 }
      );
    }

    const secret = process.env.SESSION_SECRET;

    if (!secret || secret.length < 32) {
      return NextResponse.json(
        { success: false, message: "Invalid session configuration." },
        { status: 500 }
      );
    }

    const secretKey = new TextEncoder().encode(secret);
    const { payload } = await jwtVerify(token, secretKey);

    if (payload.role !== "admin" || !payload.sub) {
      return NextResponse.json(
        { success: false, message: "Unauthorized access." },
        { status: 403 }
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
      return NextResponse.json(
        { success: false, message: "Invalid student or course." },
        { status: 400 }
      );
    }

    await pool.query(
      `INSERT INTO student_courses (student_id, course_id)
       VALUES ($1, $2)
       ON CONFLICT (student_id, course_id) DO NOTHING`,
      [studentId, courseId]
    );

    return NextResponse.redirect(
      new URL(
        `/admin/courses/assign/${studentId}?assigned=1`,
        request.url
      ),
      303
    );
  } catch (error) {
    console.error("Assign course error:", error);

    return NextResponse.json(
      { success: false, message: "Unable to assign course." },
      { status: 500 }
    );
  }
}
