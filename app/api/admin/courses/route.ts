
import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { jwtVerify } from "jose";
import pool from "@/lib/db";

async function verifyAdmin() {
  const cookieStore = await cookies();
  const token = cookieStore.get("admin_session")?.value;

  if (!token) return false;

  const secret = process.env.SESSION_SECRET;

  if (!secret || secret.length < 32) return false;

  try {
    const { payload } = await jwtVerify(
      token,
      new TextEncoder().encode(secret)
    );

    return payload.role === "admin" && !!payload.sub;
  } catch {
    return false;
  }
}

// GET: Fetch one course
export async function GET(request: Request) {
  try {
    if (!(await verifyAdmin())) {
      return NextResponse.json(
        { success: false, message: "Admin login required." },
        { status: 401 }
      );
    }

    const { searchParams } = new URL(request.url);
    const id = Number(searchParams.get("id"));

    if (!Number.isInteger(id) || id <= 0) {
      return NextResponse.json(
        { success: false, message: "Invalid course ID." },
        { status: 400 }
      );
    }

    const result = await pool.query(
      `SELECT id, course_name, description
       FROM courses
       WHERE id = $1`,
      [id]
    );

    if (result.rows.length === 0) {
      return NextResponse.json(
        { success: false, message: "Course not found." },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      course: result.rows[0],
    });
  } catch (error) {
    console.error("Fetch course error:", error);

    return NextResponse.json(
      { success: false, message: "Unable to fetch course." },
      { status: 500 }
    );
  }
}

// POST: Add a new course
export async function POST(request: Request) {
  try {
    if (!(await verifyAdmin())) {
      return NextResponse.json(
        { success: false, message: "Admin login required." },
        { status: 401 }
      );
    }

    const body = await request.json();

    const courseName = String(body.courseName || "").trim();
    const description = String(body.description || "").trim();

    if (!courseName) {
      return NextResponse.json(
        { success: false, message: "Course name is required." },
        { status: 400 }
      );
    }

    const result = await pool.query(
      `INSERT INTO courses (course_name, description)
       VALUES ($1, $2)
       RETURNING id, course_name, description, created_at`,
      [courseName, description || null]
    );

    return NextResponse.json({
      success: true,
      message: "Course added successfully!",
      course: result.rows[0],
    });
  } catch (error) {
    console.error("Add course error:", error);

    return NextResponse.json(
      { success: false, message: "Unable to add course." },
      { status: 500 }
    );
  }
}

// PUT: Update an existing course
export async function PUT(request: Request) {
  try {
    if (!(await verifyAdmin())) {
      return NextResponse.json(
        { success: false, message: "Admin login required." },
        { status: 401 }
      );
    }

    const body = await request.json();

    const id = Number(body.id);
    const courseName = String(body.courseName || "").trim();
    const description = String(body.description || "").trim();

    if (!Number.isInteger(id) || id <= 0 || !courseName) {
      return NextResponse.json(
        { success: false, message: "Valid course ID and name are required." },
        { status: 400 }
      );
    }

    const result = await pool.query(
      `UPDATE courses
       SET course_name = $1, description = $2
       WHERE id = $3
       RETURNING id, course_name, description`,
      [courseName, description || null, id]
    );

    if (result.rows.length === 0) {
      return NextResponse.json(
        { success: false, message: "Course not found." },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      message: "Course updated successfully!",
      course: result.rows[0],
    });
  } catch (error) {
    console.error("Update course error:", error);

    return NextResponse.json(
      { success: false, message: "Unable to update course." },
      { status: 500 }
    );
  }
}
