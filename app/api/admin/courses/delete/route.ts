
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
      return NextResponse.json(
        { message: "Server configuration error." },
        { status: 500 }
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
    const courseId = String(formData.get("courseId") || "").trim();

    if (!/^\d+$/.test(courseId)) {
      return NextResponse.redirect(
        new URL("/admin/courses?delete=invalid", request.url),
        303
      );
    }

    const result = await pool.query(
      `DELETE FROM courses c
       WHERE c.id = $1
       AND NOT EXISTS (
         SELECT 1 FROM student_courses sc
         WHERE sc.course_id = c.id
       )
       AND NOT EXISTS (
         SELECT 1 FROM course_modules cm
         WHERE cm.course_id = c.id
       )
       AND NOT EXISTS (
         SELECT 1 FROM course_assignments ca
         WHERE ca.course_id = c.id
       )`,
      [courseId]
    );

    if (result.rowCount === 0) {
      return NextResponse.redirect(
        new URL("/admin/courses?delete=blocked", request.url),
        303
      );
    }

    return NextResponse.redirect(
      new URL("/admin/courses?delete=success", request.url),
      303
    );
  } catch (error) {
    console.error("Delete course error:", error);

    return NextResponse.json(
      { message: "Unable to delete course." },
      { status: 500 }
    );
  }
}
