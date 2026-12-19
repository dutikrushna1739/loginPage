
import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { jwtVerify } from "jose";
import pool from "@/lib/db";

export async function POST(request: Request) {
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
      { error: "SESSION_SECRET is not configured." },
      { status: 500 }
    );
  }

  try {
    const { payload } = await jwtVerify(
      token,
      new TextEncoder().encode(secret)
    );

    if (payload.role !== "admin" || !payload.sub) {
      return NextResponse.redirect(
        new URL("/admin/login", request.url)
      );
    }
  } catch {
    return NextResponse.redirect(
      new URL("/admin/login", request.url)
    );
  }

  const formData = await request.formData();

  const courseId = Number(formData.get("courseId"));
  const moduleId = Number(formData.get("moduleId"));
  const lessonId = Number(formData.get("lessonId"));

  if (
    !Number.isInteger(courseId) || courseId <= 0 ||
    !Number.isInteger(moduleId) || moduleId <= 0 ||
    !Number.isInteger(lessonId) || lessonId <= 0
  ) {
    return NextResponse.json(
      { error: "Invalid lesson details." },
      { status: 400 }
    );
  }

  const result = await pool.query(
    `DELETE FROM course_lessons AS cl
     USING course_modules AS cm
     WHERE cl.id = $1
       AND cl.module_id = $2
       AND cm.id = cl.module_id
       AND cm.course_id = $3`,
    [lessonId, moduleId, courseId]
  );

  if (result.rowCount === 0) {
    return NextResponse.json(
      { error: "Lesson not found." },
      { status: 404 }
    );
  }

  return NextResponse.redirect(
    new URL(
      `/admin/courses/content/${courseId}/modules/${moduleId}?deleted=success`,
      request.url
    )
  );
}
