
import Link from "next/link";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { jwtVerify } from "jose";
import pool from "@/lib/db";
import DeleteCourseButton from "./DeleteCourseButton";

export const dynamic = "force-dynamic";

export default async function ManageCoursesPage() {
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
    `SELECT id, course_name, description, created_at
     FROM courses
     ORDER BY created_at DESC`
  );

  const courses = result.rows;

  return (
    <main className="min-h-screen bg-gray-100">
      <header className="bg-blue-900 px-6 py-6 text-white">
        <h1 className="text-2xl font-bold">
          Exelixi Admin Portal
        </h1>
        <p className="mt-1 text-blue-200">
          Manage Courses
        </p>
      </header>

      <section className="mx-auto max-w-6xl px-6 py-10">
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">
              All Courses
            </h2>
            <p className="mt-2 text-gray-600">
              Total Courses: {courses.length}
            </p>
          </div>

          <Link
            href="/admin/courses/new"
            className="rounded-lg bg-blue-700 px-5 py-3 font-semibold text-white hover:bg-blue-800"
          >
            + Add New Course
          </Link>
        </div>

        {courses.length === 0 ? (
          <div className="rounded-xl bg-white p-10 text-center shadow">
            <h3 className="text-xl font-bold text-gray-800">
              No Courses Available
            </h3>

            <p className="mt-2 text-gray-500">
              Start by adding your first course.
            </p>

            <Link
              href="/admin/courses/new"
              className="mt-5 inline-block rounded-lg bg-blue-700 px-5 py-3 font-semibold text-white hover:bg-blue-800"
            >
              Add Your First Course
            </Link>
          </div>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {courses.map((course) => (
              <div
                key={course.id}
                className="rounded-xl bg-white p-6 shadow"
              >
                <h3 className="text-xl font-bold text-blue-800">
                  {course.course_name}
                </h3>

                <p className="mt-3 text-sm text-gray-600">
                  {course.description || "No description added."}
                </p>

                <p className="mt-5 text-xs text-gray-400">
                  Course ID: {course.id}
                </p>

                <div className="mt-5 flex flex-wrap gap-3">
                  <Link
                    href={`/admin/courses/${course.id}/edit`}
                    className="rounded-lg bg-blue-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-800"
                  >
                    Edit Course
                  </Link>

                  <DeleteCourseButton courseId={course.id} />
                </div>
              </div>
            ))}
          </div>
        )}

        <Link
          href="/admin/dashboard"
          className="mt-8 inline-block font-semibold text-blue-700"
        >
          ← Back to Admin Dashboard
        </Link>
      </section>
    </main>
  );
}
