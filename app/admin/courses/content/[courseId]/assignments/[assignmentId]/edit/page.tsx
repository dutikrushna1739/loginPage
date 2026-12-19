
import { cookies } from "next/headers";
import { redirect, notFound } from "next/navigation";
import { jwtVerify } from "jose";
import Link from "next/link";
import pool from "@/lib/db";

export const dynamic = "force-dynamic";

export default async function EditAssignmentPage({
  params,
}: {
  params: Promise<{
    courseId: string;
    assignmentId: string;
  }>;
}) {
  const { courseId, assignmentId } = await params;

  const courseIdNumber = Number(courseId);
  const assignmentIdNumber = Number(assignmentId);

  if (
    !Number.isInteger(courseIdNumber) ||
    courseIdNumber <= 0 ||
    !Number.isInteger(assignmentIdNumber) ||
    assignmentIdNumber <= 0
  ) {
    notFound();
  }

  const cookieStore = await cookies();
  const token = cookieStore.get("admin_session")?.value;

  if (!token) redirect("/admin/login");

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

  const result = await pool.query(
    `SELECT
       ca.id,
       ca.title,
       ca.description,
       ca.due_date,
       c.course_name
     FROM course_assignments ca
     INNER JOIN courses c ON c.id = ca.course_id
     WHERE ca.id = $1 AND ca.course_id = $2`,
    [assignmentIdNumber, courseIdNumber]
  );

  if (result.rows.length === 0) {
    notFound();
  }

  const assignment = result.rows[0];

  const formattedDueDate = assignment.due_date
    ? new Date(assignment.due_date).toISOString().slice(0, 10)
    : "";

  return (
    <main className="min-h-screen bg-gray-100 p-6">
      <div className="mx-auto max-w-3xl">

        <Link
          href={`/admin/courses/content/${courseId}/assignments`}
          className="text-blue-600 hover:underline"
        >
          ← Back to Assignments
        </Link>

        <div className="mt-5 rounded-xl bg-white p-6 shadow">
          <h1 className="mb-2 text-2xl font-bold text-gray-900">
            Edit Assignment
          </h1>

          <p className="mb-6 text-gray-600">
            Course: {assignment.course_name}
          </p>

          <form
            action="/api/admin/courses/content/assignments/update"
            method="POST"
            className="space-y-5"
          >
            <input
              type="hidden"
              name="courseId"
              value={courseId}
            />

            <input
              type="hidden"
              name="assignmentId"
              value={assignment.id}
            />

            <div>
              <label className="mb-2 block font-medium text-gray-700">
                Assignment Title
              </label>

              <input
                type="text"
                name="title"
                required
                defaultValue={assignment.title}
                className="w-full rounded-lg border border-gray-300 p-3 text-gray-900"
              />
            </div>

            <div>
              <label className="mb-2 block font-medium text-gray-700">
                Description and Instructions
              </label>

              <textarea
                name="description"
                rows={6}
                defaultValue={assignment.description || ""}
                className="w-full rounded-lg border border-gray-300 p-3 text-gray-900"
              />
            </div>

            <div>
              <label className="mb-2 block font-medium text-gray-700">
                Due Date
              </label>

              <input
                type="date"
                name="dueDate"
                defaultValue={formattedDueDate}
                className="w-full rounded-lg border border-gray-300 p-3 text-gray-900"
              />
            </div>

            <button
              type="submit"
              className="rounded-lg bg-blue-600 px-6 py-3 font-semibold text-white hover:bg-blue-700"
            >
              Update Assignment
            </button>
          </form>
        </div>
      </div>
    </main>
  );
}
