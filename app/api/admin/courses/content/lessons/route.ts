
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
    const moduleId = Number(formData.get("moduleId"));

    const title = String(formData.get("title") || "").trim();
    const description = String(
      formData.get("description") || ""
    ).trim();

    const videoUrl = String(
      formData.get("videoUrl") || ""
    ).trim();

    const materialUrl = String(
      formData.get("materialUrl") || ""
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
        { success: false, message: "Invalid lesson details." },
        { status: 400 }
      );
    }

    function isValidUrl(value: string) {
      if (!value) return true;

      try {
        const url = new URL(value);
        return url.protocol === "http:" || url.protocol === "https:";
      } catch {
        return false;
      }
    }

    if (!isValidUrl(videoUrl) || !isValidUrl(materialUrl)) {
      return NextResponse.json(
        { success: false, message: "Please enter valid HTTP or HTTPS URLs." },
        { status: 400 }
      );
    }

    const moduleResult = await pool.query(
      `SELECT id
       FROM course_modules
       WHERE id = $1 AND course_id = $2`,
      [moduleId, courseId]
    );

    if (moduleResult.rows.length === 0) {
      return NextResponse.json(
        { success: false, message: "Module not found for this course." },
        { status: 404 }
      );
    }

    const positionResult = await pool.query(
      `SELECT COALESCE(MAX(position), 0) + 1 AS next_position
       FROM course_lessons
       WHERE module_id = $1`,
      [moduleId]
    );

    const position = positionResult.rows[0].next_position;

    await pool.query(
      `INSERT INTO course_lessons
       (module_id, title, description, video_url, material_url, position)
       VALUES ($1, $2, $3, $4, $5, $6)`,
      [
        moduleId,
        title,
        description || null,
        videoUrl || null,
        materialUrl || null,
        position,
      ]
    );

    return NextResponse.redirect(
      new URL(
        `/admin/courses/content/${courseId}/modules/${moduleId}`,
        request.url
      )
    );
  } catch (error) {
    console.error("ADD LESSON ERROR:", error);

    return NextResponse.json(
      { success: false, message: "Something went wrong while adding lesson." },
      { status: 500 }
    );
  }
}
