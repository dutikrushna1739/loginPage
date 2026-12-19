
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { jwtVerify } from "jose";
import Link from "next/link";
import pool from "@/lib/db";

export const dynamic = "force-dynamic";

export default async function AssignmentManagementPage() {
  const cookieStore = await cookies();
  const token = cookieStore.get("admin_session")?.value;

  if (!token) redirect("/admin/login");

  const secret = process.env.SESSION_SECRET;
  if (!secret) redirect("/admin/login");

  try {
    const secretKey = new TextEncoder().encode(secret);
    const { payload } = await jwtVerify(token, secretKey);

    if (payload.role !== "admin" || !payload.sub) {
      redirect("/admin/login");
    }
  } catch {
    redirect("/admin/login");
  }

  const result = await pool.query(
    `SELECT
       c.id,
       c.course_name,
       COUNT(a.id)::int AS total_assignments
     FROM courses c
     LEFT JOIN course_assignments a ON a.course_id = c.id
     GROUP BY c.id, c.course_name
     ORDER BY c.course_name ASC`
  );

  const courses = result.rows;

  return (
    <main className="min-h-screen bg-gray-100">
      <header className="bg-blue-900 px-6 py-6 text-white">
        <h1 className="text-2xl font-bold">
          Assignment Management
        </h1>
        <p className="mt-1 text-blue-200">
          Manage assignments for all courses
        </p>
      </header>

      <section className="mx-auto max-w-6xl px-6 py-10">
        <Link
          href="/admin/dashboard"
          className="text-blue-700 font-semibold hover:underline"
        >
          ← Back to Admin Dashboard
        </Link>

        <div className="mt-6 rounded-xl bg-white p-6 shadow">
          <h2 className="text-xl font-bold text-gray-900">
            All Courses
          </h2>

          <p className="mt-2 text-sm text-gray-600">
            Select a course to add, edit or delete its assignments.
          </p>

          <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {courses.map((course) => (
              <div
                key={course.id}
                className="rounded-xl border border-gray-200 p-5"
              >
                <h3 className="text-lg font-bold text-gray-900">
                  {course.course_name}
                </h3>

                <p className="mt-3 text-sm text-gray-600">
                  Total Assignments: {course.total_assignments}
                </p>

                <Link
                  href={`/admin/courses/content/${course.id}/assignments`}
                  className="mt-5 inline-block rounded-lg bg-blue-700 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-800"
                >
                  Manage Assignments →
                </Link>
              </div>
            ))}
          </div>

          {courses.length === 0 && (
            <p className="mt-6 text-gray-500">
              No courses found. Please add a course first.
            </p>
          )}
        </div>
      </section>
    </main>
  );
}
