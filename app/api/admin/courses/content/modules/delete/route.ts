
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

    const { payload } = await jwtVerify(
      token,
      new TextEncoder().encode(secret)
    );

    if (payload.role !== "admin" || !payload.sub) {
      return NextResponse.redirect(
        new URL("/admin/login", request.url)
      );
    }

    const formData = await request.formData();

    const courseId = Number(formData.get("courseId"));
    const moduleId = Number(formData.get("moduleId"));

    if (
      !Number.isInteger(courseId) ||
      courseId <= 0 ||
      !Number.isInteger(moduleId) ||
      moduleId <= 0
    ) {
      return NextResponse.json(
        { message: "Invalid course or module ID." },
        { status: 400 }
      );
    }

    const result = await pool.query(
      `DELETE FROM course_modules cm
       WHERE cm.id = $1
       AND cm.course_id = $2
       AND NOT EXISTS (
         SELECT 1
         FROM course_lessons cl
         WHERE cl.module_id = cm.id
       )
       RETURNING cm.id`,
      [moduleId, courseId]
    );

    if (result.rows.length === 0) {
      return NextResponse.redirect(
        new URL(
          `/admin/courses/content/${courseId}?delete=blocked`,
          request.url
        )
      );
    }

    return NextResponse.redirect(
      new URL(
        `/admin/courses/content/${courseId}?delete=success`,
        request.url
      )
    );
  } catch (error) {
    console.error("Delete module error:", error);

    return NextResponse.json(
      { message: "Unable to delete module." },
      { status: 500 }
    );
  }
}
