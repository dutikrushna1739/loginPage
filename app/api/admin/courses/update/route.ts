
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
    const courseName = String(formData.get("courseName") || "").trim();
    const description = String(formData.get("description") || "").trim();

    if (!/^\d+$/.test(courseId) || !courseName) {
      return NextResponse.json(
        { message: "Valid course ID and course name are required." },
        { status: 400 }
      );
    }

    if (courseName.length > 150) {
      return NextResponse.json(
        { message: "Course name must be 150 characters or fewer." },
        { status: 400 }
      );
    }

    await pool.query(
      `UPDATE courses
       SET course_name = $1,
           description = $2
       WHERE id = $3`,
      [courseName, description || null, courseId]
    );

    return NextResponse.redirect(
      new URL("/admin/courses", request.url),
      303
    );
  } catch (error) {
    console.error("Update course error:", error);

    return NextResponse.json(
      { message: "Unable to update course." },
      { status: 500 }
    );
  }
}
