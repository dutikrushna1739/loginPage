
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
      throw new Error("SESSION_SECRET is not configured.");
    }

    const { payload } = await jwtVerify(
      token,
      new TextEncoder().encode(secret)
    );

    if (payload.role !== "admin") {
      return NextResponse.redirect(
        new URL("/admin/login", request.url)
      );
    }

    const formData = await request.formData();

    const courseId = Number(formData.get("courseId"));
    const title = String(formData.get("title") || "").trim();
    const description = String(
      formData.get("description") || ""
    ).trim();

    if (
      !Number.isInteger(courseId) ||
      courseId <= 0 ||
      !title ||
      title.length > 200
    ) {
      return NextResponse.json(
        { success: false, message: "Invalid course or module title." },
        { status: 400 }
      );
    }

    const courseResult = await pool.query(
      "SELECT id FROM courses WHERE id = $1",
      [courseId]
    );

    if (courseResult.rows.length === 0) {
      return NextResponse.json(
        { success: false, message: "Course not found." },
        { status: 404 }
      );
    }

    const positionResult = await pool.query(
      `SELECT COALESCE(MAX(position), 0) + 1 AS next_position
       FROM course_modules
       WHERE course_id = $1`,
      [courseId]
    );

    const position = positionResult.rows[0].next_position;

    await pool.query(
      `INSERT INTO course_modules
       (course_id, title, description, position)
       VALUES ($1, $2, $3, $4)`,
      [courseId, title, description || null, position]
    );

    return NextResponse.redirect(
      new URL(`/admin/courses/content/${courseId}`, request.url)
    );
  } catch (error) {
    console.error("ADD MODULE ERROR:", error);

    return NextResponse.json(
      { success: false, message: "Something went wrong while adding module." },
      { status: 500 }
    );
  }
}
