
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { jwtVerify } from "jose";
import pool from "@/lib/db";

export async function POST(request: Request) {
  const cookieStore = await cookies();
  const token = cookieStore.get("admin_session")?.value;

  if (!token) {
    redirect("/admin/login");
  }

  const secret = process.env.SESSION_SECRET;

  if (!secret) {
    throw new Error("SESSION_SECRET is not configured.");
  }

  try {
    const { payload } = await jwtVerify(
      token,
      new TextEncoder().encode(secret)
    );

    if (payload.role !== "admin") {
      redirect("/admin/login");
    }
  } catch {
    redirect("/admin/login");
  }

  const formData = await request.formData();

  const courseId = Number(formData.get("courseId"));
  const title = String(formData.get("title") || "").trim();
  const description = String(formData.get("description") || "").trim();
  const dueDateValue = String(formData.get("dueDate") || "").trim();

  if (!Number.isInteger(courseId) || courseId <= 0 || !title) {
    return new Response("Invalid course ID or assignment title.", {
      status: 400,
    });
  }

  const dueDate = dueDateValue || null;

  if (
    dueDate &&
    !/^\d{4}-\d{2}-\d{2}$/.test(dueDate)
  ) {
    return new Response("Invalid due date.", {
      status: 400,
    });
  }

  const courseResult = await pool.query(
    "SELECT id FROM courses WHERE id = $1",
    [courseId]
  );

  if (courseResult.rows.length === 0) {
    return new Response("Course not found.", {
      status: 404,
    });
  }

  await pool.query(
    `INSERT INTO course_assignments
      (course_id, title, description, due_date)
     VALUES ($1, $2, $3, $4)`,
    [courseId, title, description || null, dueDate]
  );

  redirect(`/admin/courses/content/${courseId}/assignments`);
}
