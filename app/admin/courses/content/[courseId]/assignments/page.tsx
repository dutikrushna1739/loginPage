
import { cookies } from "next/headers";
import { redirect, notFound } from "next/navigation";
import { jwtVerify } from "jose";
import Link from "next/link";
import pool from "@/lib/db";

export const dynamic = "force-dynamic";

export default async function CourseAssignmentsPage({
  params,
}: {
  params: Promise<{ courseId: string }>;
}) {
  const { courseId } = await params;
  const courseIdNumber = Number(courseId);

  if (!Number.isInteger(courseIdNumber) || courseIdNumber <= 0) {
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

  const courseResult = await pool.query(
    "SELECT id, course_name FROM courses WHERE id = $1",
    [courseIdNumber]
  );

  if (courseResult.rows.length === 0) {
    notFound();
  }

  const course = courseResult.rows[0];

  const assignmentResult = await pool.query(
    `SELECT id, title, description, due_date, created_at
     FROM course_assignments
     WHERE course_id = $1
     ORDER BY created_at DESC`,
    [courseIdNumber]
  );

  const assignments = assignmentResult.rows;

  return (
    <main className="min-h-screen bg-gray-100 p-6">
      <div className="mx-auto max-w-5xl">

        <div className="mb-6">
          <Link
            href={`/admin/courses/content/${courseId}`}
            className="text-blue-600 hover:underline"
          >
            ← Back to Course Content
          </Link>

          <h1 className="mt-4 text-3xl font-bold text-gray-900">
            Assignment Management
          </h1>

          <p className="mt-2 text-gray-600">
            Course: {course.course_name}
          </p>
        </div>

        <section className="mb-8 rounded-xl bg-white p-6 shadow">
          <h2 className="mb-5 text-xl font-semibold text-gray-900">
            Add New Assignment
          </h2>

          <form
            action="/api/admin/courses/content/assignments"
            method="POST"
            className="space-y-4"
          >
            <input
              type="hidden"
              name="courseId"
              value={courseId}
            />

            <div>
              <label className="mb-2 block font-medium text-gray-700">
                Assignment Title
              </label>

              <input
                type="text"
                name="title"
                required
                placeholder="Example: Linux Fundamentals Assignment"
                className="w-full rounded-lg border border-gray-300 p-3 text-gray-900 outline-none focus:border-blue-500"
              />
            </div>

            <div>
              <label className="mb-2 block font-medium text-gray-700">
                Description and Instructions
              </label>

              <textarea
                name="description"
                rows={5}
                placeholder="Write assignment instructions here..."
                className="w-full rounded-lg border border-gray-300 p-3 text-gray-900 outline-none focus:border-blue-500"
              />
            </div>

            <div>
              <label className="mb-2 block font-medium text-gray-700">
                Due Date
              </label>

              <input
                type="date"
                name="dueDate"
                className="w-full rounded-lg border border-gray-300 p-3 text-gray-900 outline-none focus:border-blue-500"
              />
            </div>

            <button
              type="submit"
              className="rounded-lg bg-blue-600 px-6 py-3 font-semibold text-white hover:bg-blue-700"
            >
              Add Assignment
            </button>
          </form>
        </section>

        <section className="rounded-xl bg-white p-6 shadow">
          <div className="mb-5 flex items-center justify-between">
            <h2 className="text-xl font-semibold text-gray-900">
              All Assignments
            </h2>

            <span className="rounded-full bg-blue-100 px-4 py-1 text-sm font-semibold text-blue-700">
              {assignments.length} Total
            </span>
          </div>

          {assignments.length === 0 ? (
            <p className="rounded-lg bg-gray-50 p-5 text-gray-500">
              No assignments added yet.
            </p>
          ) : (
            <div className="space-y-4">
              {assignments.map((assignment: any) => (
                <div
                  key={assignment.id}
                  className="rounded-lg border border-gray-200 p-5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <h3 className="text-lg font-semibold text-gray-900">
                      {assignment.title}
                    </h3>

                    <div className="flex flex-wrap gap-2">
                      <Link
                        href={`/admin/courses/content/${courseId}/assignments/${assignment.id}/edit`}
                        className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700"
                      >
                        Edit Assignment
                      </Link>

                      <form
                        action="/api/admin/courses/content/assignments/delete"
                        method="POST"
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

                        <button
                          type="submit"
                          className="rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-700"
                        >
                          Delete Assignment
                        </button>
                      </form>
                    </div>
                  </div>

                  <p className="mt-2 whitespace-pre-wrap text-gray-600">
                    {assignment.description || "No description provided."}
                  </p>

                  <p className="mt-3 text-sm font-medium text-gray-700">
                    Due Date:{" "}
                    {assignment.due_date
                      ? new Date(assignment.due_date).toLocaleDateString(
                          "en-IN",
                          {
                            day: "2-digit",
                            month: "short",
                            year: "numeric",
                            timeZone: "UTC",
                          }
                        )
                      : "No due date"}
                  </p>
                </div>
              ))}
            </div>
          )}
        </section>

      </div>
    </main>
  );
}
