
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { jwtVerify } from "jose";
import Link from "next/link";
import pool from "@/lib/db";
import DeleteCourseButton from "../DeleteCourseButton";

export const dynamic = "force-dynamic";

export default async function AdminCourseContentPage() {
  const cookieStore = await cookies();
  const token = cookieStore.get("admin_session")?.value;

  if (!token) redirect("/admin/login");

  const secret = process.env.SESSION_SECRET;
  if (!secret) throw new Error("SESSION_SECRET is not configured.");

  let payload;

  try {
    ({ payload } = await jwtVerify(
      token,
      new TextEncoder().encode(secret)
    ));
  } catch {
    redirect("/admin/login");
  }

  if (payload.role !== "admin") {
    redirect("/admin/login");
  }

  const result = await pool.query(
    `SELECT id, course_name, description, created_at
     FROM courses
     ORDER BY created_at DESC`
  );

  const courses = result.rows;

  return (
    <main className="min-h-screen bg-slate-100">
      <header className="bg-gradient-to-r from-blue-950 to-indigo-900 px-6 py-10 text-white">
        <div className="mx-auto max-w-7xl">
          <Link
            href="/admin/dashboard"
            className="text-sm text-blue-200 hover:text-white"
          >
            ← Back to Admin Dashboard
          </Link>

          <h1 className="mt-5 text-3xl font-bold">
            Course Content Management
          </h1>

          <p className="mt-2 text-blue-200">
            Manage modules, video lectures, study materials and assignments.
          </p>
        </div>
      </header>

      <section className="mx-auto max-w-7xl px-6 py-10">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-2xl font-bold text-slate-900">
            Select a Course
          </h2>

          <span className="rounded-full bg-blue-100 px-4 py-2 text-sm font-semibold text-blue-800">
            {courses.length} Courses
          </span>
        </div>

        {courses.length === 0 ? (
          <div className="mt-8 rounded-2xl bg-white p-8 text-center shadow-sm">
            <h3 className="text-xl font-bold text-slate-900">
              No Courses Available
            </h3>

            <p className="mt-2 text-slate-500">
              Add a course before managing its content.
            </p>

            <Link
              href="/admin/courses/new"
              className="mt-5 inline-block rounded-xl bg-blue-900 px-5 py-3 font-semibold text-white hover:bg-blue-800"
            >
              Add New Course
            </Link>
          </div>
        ) : (
          <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {courses.map((course: {
              id: number;
              course_name: string;
              description: string | null;
            }) => (
              <div
                key={course.id}
                className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
              >
                <div className="text-4xl">📚</div>

                <h3 className="mt-4 text-xl font-bold text-blue-900">
                  {course.course_name}
                </h3>

                <p className="mt-3 text-sm leading-6 text-slate-500">
                  {course.description || "No course description available."}
                </p>

                <div className="mt-6 flex flex-wrap gap-2">
                  <Link
                    href={`/admin/courses/content/${course.id}`}
                    className="rounded-xl bg-blue-900 px-4 py-3 text-sm font-semibold text-white hover:bg-blue-800"
                  >
                    Manage Content →
                  </Link>

                  <Link
                    href={`/admin/courses/${course.id}/edit`}
                    className="rounded-xl bg-amber-500 px-4 py-3 text-sm font-semibold text-white hover:bg-amber-600"
                  >
                    Edit Course
                  </Link>

                  <DeleteCourseButton courseId={course.id} />
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}
