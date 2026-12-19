
import { cookies } from "next/headers";
import { redirect, notFound } from "next/navigation";
import { jwtVerify } from "jose";
import Link from "next/link";
import pool from "@/lib/db";

export const dynamic = "force-dynamic";

export default async function ManageCourseContentPage({
  params,
}: {
  params: Promise<{ courseId: string }>;
}) {
  const { courseId } = await params;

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

  const courseIdNumber = Number(courseId);

  if (!Number.isInteger(courseIdNumber) || courseIdNumber <= 0) {
    notFound();
  }

  const courseResult = await pool.query(
    "SELECT id, course_name, description FROM courses WHERE id = $1",
    [courseIdNumber]
  );

  if (courseResult.rows.length === 0) {
    notFound();
  }

  const course = courseResult.rows[0];

  const modulesResult = await pool.query(
    `SELECT id, title, description, position, created_at
     FROM course_modules
     WHERE course_id = $1
     ORDER BY position ASC, created_at ASC`,
    [courseIdNumber]
  );

  const modules = modulesResult.rows;

  return (
    <main className="min-h-screen bg-slate-100">
      <header className="bg-gradient-to-r from-blue-950 to-indigo-900 px-6 py-10 text-white">
        <div className="mx-auto max-w-7xl">
          <Link
            href="/admin/courses/content"
            className="text-sm text-blue-200 hover:text-white"
          >
            ← Back to Course Content
          </Link>

          <p className="mt-6 text-sm tracking-widest text-blue-200">
            EXELIXI ADMIN PANEL
          </p>

          <h1 className="mt-4 text-3xl font-bold">
            {course.course_name}
          </h1>

          <p className="mt-2 text-blue-200">
            Manage course modules and learning content.
          </p>
        </div>
      </header>

      <section className="mx-auto max-w-7xl px-6 py-10">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
          <div className="lg:col-span-1">
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <h2 className="text-xl font-bold text-slate-900">
                Add New Module
              </h2>

              <form
                action="/api/admin/courses/content/modules"
                method="POST"
                className="mt-6 space-y-5"
              >
                <input
                  type="hidden"
                  name="courseId"
                  value={course.id}
                />

                <div>
                  <label className="mb-2 block text-sm font-semibold text-slate-700">
                    Module Title
                  </label>
                  <input
                    type="text"
                    name="title"
                    required
                    maxLength={200}
                    placeholder="Example: Linux Fundamentals"
                    className="w-full rounded-xl border border-slate-300 px-4 py-3 text-slate-900 outline-none focus:border-blue-700"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-semibold text-slate-700">
                    Module Description
                  </label>
                  <textarea
                    name="description"
                    rows={4}
                    placeholder="Enter module description..."
                    className="w-full rounded-xl border border-slate-300 px-4 py-3 text-slate-900 outline-none focus:border-blue-700"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full rounded-xl bg-blue-900 px-5 py-3 font-semibold text-white transition hover:bg-blue-800"
                >
                  Add Module +
                </button>
              </form>
            </div>
          </div>

          <div className="lg:col-span-2">
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="text-xl font-bold text-slate-900">
                  Course Modules
                </h2>

                <span className="rounded-full bg-blue-100 px-4 py-2 text-sm font-semibold text-blue-800">
                  {modules.length} Modules
                </span>
              </div>

              {modules.length === 0 ? (
                <div className="mt-6 rounded-xl bg-slate-50 p-8 text-center">
                  <div className="text-4xl">📚</div>
                  <h3 className="mt-3 font-bold text-slate-800">
                    No Modules Added Yet
                  </h3>
                  <p className="mt-2 text-sm text-slate-500">
                    Use the form to add your first course module.
                  </p>
                </div>
              ) : (
                <div className="mt-6 space-y-4">
                  {modules.map((module: {
                    id: number;
                    title: string;
                    description: string | null;
                    position: number;
                  }, index: number) => (
                    <div
                      key={module.id}
                      className="rounded-xl border border-slate-200 p-5"
                    >
                      <div className="flex items-start gap-4">
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-blue-100 font-bold text-blue-900">
                          {index + 1}
                        </div>

                        <div className="min-w-0 flex-1">
                          <h3 className="font-bold text-slate-900">
                            {module.title}
                          </h3>

                          <p className="mt-2 text-sm text-slate-500">
                            {module.description || "No description added."}
                          </p>

                          <div className="mt-4 flex flex-wrap items-center gap-3">
                            <Link
                              href={`/admin/courses/content/${course.id}/modules/${module.id}`}
                              className="text-sm font-semibold text-blue-700 hover:text-blue-900"
                            >
                              Manage Lessons →
                            </Link>

                            <Link
                              href={`/admin/courses/content/${course.id}/modules/${module.id}/edit`}
                              className="rounded-lg bg-amber-500 px-4 py-2 text-sm font-semibold text-white hover:bg-amber-600"
                            >
                              Edit Module
                            </Link>

                            <form
                              action="/api/admin/courses/content/modules/delete"
                              method="POST"
                            >
                              <input
                                type="hidden"
                                name="courseId"
                                value={course.id}
                              />
                              <input
                                type="hidden"
                                name="moduleId"
                                value={module.id}
                              />
                              <button
                                type="submit"
                                className="rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-700"
                              >
                                Delete Module
                              </button>
                            </form>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>

        <Link
          href="/admin/dashboard"
          className="mt-8 inline-block rounded-xl border border-slate-300 bg-white px-5 py-3 font-semibold text-slate-700 hover:bg-slate-50"
        >
          Back to Admin Dashboard
        </Link>
      </section>
    </main>
  );
}
