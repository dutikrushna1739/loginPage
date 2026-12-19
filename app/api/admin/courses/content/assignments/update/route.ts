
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
  const assignmentId = Number(formData.get("assignmentId"));
  const title = String(formData.get("title") || "").trim();
  const description = String(formData.get("description") || "").trim();
  const dueDateValue = String(formData.get("dueDate") || "").trim();

  if (
    !Number.isInteger(courseId) ||
    courseId <= 0 ||
    !Number.isInteger(assignmentId) ||
    assignmentId <= 0 ||
    !title
  ) {
    return new Response("Invalid assignment details.", {
      status: 400,
    });
  }

  const dueDate = dueDateValue || null;

  if (dueDate && !/^\d{4}-\d{2}-\d{2}$/.test(dueDate)) {
    return new Response("Invalid due date.", {
      status: 400,
    });
  }

  const result = await pool.query(
    `UPDATE course_assignments
     SET title = $1,
         description = $2,
         due_date = $3
     WHERE id = $4 AND course_id = $5
     RETURNING id`,
    [
      title,
      description || null,
      dueDate,
      assignmentId,
      courseId,
    ]
  );

  if (result.rows.length === 0) {
    return new Response("Assignment not found.", {
      status: 404,
    });
  }

  redirect(`/admin/courses/content/${courseId}/assignments`);
}
