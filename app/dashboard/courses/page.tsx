
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { jwtVerify } from "jose";
import Link from "next/link";
import pool from "@/lib/db";

export default async function MyCoursesPage() {
  const cookieStore = await cookies();
  const token = cookieStore.get("student_session")?.value;

  if (!token) redirect("/login");

  const secret = process.env.SESSION_SECRET;
  if (!secret) throw new Error("SESSION_SECRET is not configured.");

  let payload;

  try {
    ({ payload } = await jwtVerify(
      token,
      new TextEncoder().encode(secret)
    ));
  } catch {
    redirect("/login");
  }

  if (payload.role !== "student" || typeof payload.sub !== "string") {
    redirect("/login");
  }

  const result = await pool.query(
    `SELECT c.id, c.course_name, c.description, sc.assigned_at
     FROM student_courses sc
     INNER JOIN courses c ON c.id = sc.course_id
     WHERE sc.student_id = $1
     ORDER BY sc.assigned_at DESC`,
    [payload.sub]
  );

  const courses = result.rows;

  return (
    <main className="min-h-screen bg-slate-100">
      <header className="bg-gradient-to-r from-blue-950 to-indigo-900 px-6 py-10 text-white">
        <div className="mx-auto max-w-7xl">
          <Link
            href="/dashboard"
            className="text-sm text-blue-200 hover:text-white"
          >
            ← Back to Dashboard
          </Link>

          <h1 className="mt-5 text-3xl font-bold">
            My Courses 📚
          </h1>

          <p className="mt-2 text-blue-200">
            Explore your assigned learning courses.
          </p>
        </div>
      </header>

      <section className="mx-auto max-w-7xl px-6 py-10">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-2xl font-bold text-slate-900">
            Your Learning Courses
          </h2>

          <span className="rounded-full bg-blue-100 px-4 py-2 text-sm font-semibold text-blue-800">
            {courses.length} Courses
          </span>
        </div>

        {courses.length === 0 ? (
          <div className="mt-8 rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm">
            <div className="text-5xl">📚</div>
            <h3 className="mt-4 text-xl font-bold text-slate-900">
              No Courses Assigned Yet
            </h3>
            <p className="mt-2 text-slate-500">
              Please contact the admin to get your courses assigned.
            </p>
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
                className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-lg"
              >
                <div className="text-4xl">📘</div>

                <h3 className="mt-4 text-xl font-bold text-blue-900">
                  {course.course_name}
                </h3>

                <p className="mt-3 text-sm leading-6 text-slate-500">
                  {course.description || "Start learning this course."}
                </p>

                <div className="mt-5 border-t border-slate-100 pt-4">
                  <span className="text-sm font-semibold text-green-700">
                    ✓ Course Assigned
                  </span>
                </div>

                <Link
                  href={`/dashboard/courses/${course.id}`}
                  className="mt-5 inline-block rounded-xl bg-blue-900 px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-800"
                >
                  Start Learning →
                </Link>
              </div>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}
