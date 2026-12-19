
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
    const title = String(formData.get("title") || "").trim();
    const description = String(
      formData.get("description") || ""
    ).trim();

    if (
      !Number.isInteger(courseId) ||
      courseId <= 0 ||
      !Number.isInteger(moduleId) ||
      moduleId <= 0 ||
      !title ||
      title.length > 200
    ) {
      return NextResponse.json(
        { message: "Invalid module details." },
        { status: 400 }
      );
    }

    const result = await pool.query(
      `UPDATE course_modules
       SET title = $1, description = $2
       WHERE id = $3 AND course_id = $4
       RETURNING id`,
      [
        title,
        description || null,
        moduleId,
        courseId,
      ]
    );

    if (result.rows.length === 0) {
      return NextResponse.json(
        { message: "Module not found." },
        { status: 404 }
      );
    }

    return NextResponse.redirect(
      new URL(
        `/admin/courses/content/${courseId}`,
        request.url
      )
    );
  } catch (error) {
    console.error("Update module error:", error);

    return NextResponse.json(
      { message: "Unable to update module." },
      { status: 500 }
    );
  }
}
