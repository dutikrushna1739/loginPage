
import { cookies } from "next/headers";
import { redirect, notFound } from "next/navigation";
import { jwtVerify } from "jose";
import Link from "next/link";
import pool from "@/lib/db";

export const dynamic = "force-dynamic";

export default async function ManageModulePage({
  params,
}: {
  params: Promise<{ courseId: string; moduleId: string }>;
}) {
  const { courseId, moduleId } = await params;

  const courseIdNumber = Number(courseId);
  const moduleIdNumber = Number(moduleId);

  if (
    !Number.isInteger(courseIdNumber) ||
    courseIdNumber <= 0 ||
    !Number.isInteger(moduleIdNumber) ||
    moduleIdNumber <= 0
  ) {
    notFound();
  }

  const cookieStore = await cookies();
  const token = cookieStore.get("admin_session")?.value;

  if (!token) redirect("/admin/login");

  const secret = process.env.SESSION_SECRET;
  if (!secret) throw new Error("SESSION_SECRET is not configured.");

  try {
    const { payload } = await jwtVerify(
      token,
      new TextEncoder().encode(secret)
    );

    if (payload.role !== "admin" || !payload.sub) {
      redirect("/admin/login");
    }
  } catch {
    redirect("/admin/login");
  }

  const moduleResult = await pool.query(
    `SELECT
       cm.id,
       cm.title,
       cm.description,
       c.id AS course_id,
       c.course_name
     FROM course_modules cm
     INNER JOIN courses c ON c.id = cm.course_id
     WHERE cm.id = $1 AND cm.course_id = $2`,
    [moduleIdNumber, courseIdNumber]
  );

  if (moduleResult.rows.length === 0) notFound();

  const moduleData = moduleResult.rows[0];

  const lessonsResult = await pool.query(
    `SELECT id, title, description, video_url, material_url, position
     FROM course_lessons
     WHERE module_id = $1
     ORDER BY position ASC, created_at ASC`,
    [moduleIdNumber]
  );

  const lessons = lessonsResult.rows;

  return (
    <main className="min-h-screen bg-slate-100">
      <header className="bg-gradient-to-r from-blue-950 to-indigo-900 px-6 py-10 text-white">
        <div className="mx-auto max-w-7xl">
          <Link
            href={`/admin/courses/content/${courseIdNumber}`}
            className="text-sm text-blue-200 hover:text-white"
          >
            ← Back to Course Modules
          </Link>

          <p className="mt-6 text-sm tracking-widest text-blue-200">
            EXELIXI ADMIN PANEL
          </p>

          <h1 className="mt-4 text-3xl font-bold">
            {moduleData.title}
          </h1>

          <p className="mt-2 text-blue-200">
            Course: {moduleData.course_name}
          </p>
        </div>
      </header>

      <section className="mx-auto max-w-7xl px-6 py-10">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">

          {/* Add Lesson Form */}
          <div className="lg:col-span-1">
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <h2 className="text-xl font-bold text-slate-900">
                Add New Lesson
              </h2>

              <form
                action="/api/admin/courses/content/lessons"
                method="POST"
                className="mt-6 space-y-5"
              >
                <input
                  type="hidden"
                  name="courseId"
                  value={courseIdNumber}
                />

                <input
                  type="hidden"
                  name="moduleId"
                  value={moduleIdNumber}
                />

                <div>
                  <label className="mb-2 block text-sm font-semibold text-slate-700">
                    Lesson Title
                  </label>
                  <input
                    type="text"
                    name="title"
                    required
                    maxLength={200}
                    placeholder="Example: Introduction to Linux"
                    className="w-full rounded-xl border border-slate-300 px-4 py-3 text-slate-900 outline-none focus:border-blue-700"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-semibold text-slate-700">
                    Lesson Description
                  </label>
                  <textarea
                    name="description"
                    rows={3}
                    placeholder="Enter lesson description..."
                    className="w-full rounded-xl border border-slate-300 px-4 py-3 text-slate-900 outline-none focus:border-blue-700"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-semibold text-slate-700">
                    Video Lecture URL
                  </label>
                  <input
                    type="url"
                    name="videoUrl"
                    placeholder="https://www.youtube.com/..."
                    className="w-full rounded-xl border border-slate-300 px-4 py-3 text-slate-900 outline-none focus:border-blue-700"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-semibold text-slate-700">
                    Study Material URL
                  </label>
                  <input
                    type="url"
                    name="materialUrl"
                    placeholder="https://example.com/notes.pdf"
                    className="w-full rounded-xl border border-slate-300 px-4 py-3 text-slate-900 outline-none focus:border-blue-700"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full rounded-xl bg-blue-900 px-5 py-3 font-semibold text-white transition hover:bg-blue-800"
                >
                  Add Lesson +
                </button>
              </form>
            </div>
          </div>

          {/* Lessons List */}
          <div className="lg:col-span-2">
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="text-xl font-bold text-slate-900">
                  Module Lessons
                </h2>

                <span className="rounded-full bg-blue-100 px-4 py-2 text-sm font-semibold text-blue-800">
                  {lessons.length} Lessons
                </span>
              </div>

              {lessons.length === 0 ? (
                <div className="mt-6 rounded-xl bg-slate-50 p-8 text-center">
                  <div className="text-4xl">🎥</div>
                  <h3 className="mt-3 font-bold text-slate-800">
                    No Lessons Added Yet
                  </h3>
                  <p className="mt-2 text-sm text-slate-500">
                    Use the form to add your first lesson.
                  </p>
                </div>
              ) : (
                <div className="mt-6 space-y-4">
                  {lessons.map((lesson: {
                    id: number;
                    title: string;
                    description: string | null;
                    video_url: string | null;
                    material_url: string | null;
                  }, index: number) => (
                    <div
                      key={lesson.id}
                      className="rounded-xl border border-slate-200 p-5"
                    >
                      <div className="flex items-start gap-4">
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-blue-100 font-bold text-blue-900">
                          {index + 1}
                        </div>

                        <div className="min-w-0 flex-1">
                          <h3 className="font-bold text-slate-900">
                            {lesson.title}
                          </h3>

                          <p className="mt-2 text-sm text-slate-500">
                            {lesson.description || "No description added."}
                          </p>

                          {lesson.video_url && (
                            <p className="mt-3">
                              <a
                                href={lesson.video_url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-sm font-semibold text-blue-700 hover:underline"
                              >
                                Watch Video →
                              </a>
                            </p>
                          )}

                          {lesson.material_url && (
                            <p className="mt-2">
                              <a
                                href={lesson.material_url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-sm font-semibold text-green-700 hover:underline"
                              >
                                Open Study Material →
                              </a>
                            </p>
                          )}

                          {/* Edit and Delete Options */}
                          <div className="mt-5 flex flex-wrap gap-3">
                            <Link
                              href={`/admin/courses/content/${courseIdNumber}/modules/${moduleIdNumber}/lessons/${lesson.id}/edit`}
                              className="rounded-lg bg-blue-100 px-4 py-2 text-sm font-semibold text-blue-800 hover:bg-blue-200"
                            >
                              Edit Lesson
                            </Link>

                            <form
                              action="/api/admin/courses/content/lessons/delete"
                              method="POST"
                              onSubmit={undefined}
                            >
                              <input
                                type="hidden"
                                name="courseId"
                                value={courseIdNumber}
                              />
                              <input
                                type="hidden"
                                name="moduleId"
                                value={moduleIdNumber}
                              />
                              <input
                                type="hidden"
                                name="lessonId"
                                value={lesson.id}
                              />

                              <button
                                type="submit"
                                className="rounded-lg bg-red-100 px-4 py-2 text-sm font-semibold text-red-700 hover:bg-red-200"
                              >
                                Delete Lesson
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
