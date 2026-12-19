
import { cookies } from "next/headers";
import { redirect, notFound } from "next/navigation";
import { jwtVerify } from "jose";
import Link from "next/link";
import pool from "@/lib/db";

export const dynamic = "force-dynamic";

export default async function EditLessonPage({
  params,
}: {
  params: Promise<{
    courseId: string;
    moduleId: string;
    lessonId: string;
  }>;
}) {
  const { courseId, moduleId, lessonId } = await params;

  const courseIdNumber = Number(courseId);
  const moduleIdNumber = Number(moduleId);
  const lessonIdNumber = Number(lessonId);

  if (
    !Number.isInteger(courseIdNumber) || courseIdNumber <= 0 ||
    !Number.isInteger(moduleIdNumber) || moduleIdNumber <= 0 ||
    !Number.isInteger(lessonIdNumber) || lessonIdNumber <= 0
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

  const result = await pool.query(
    `SELECT
       cl.id,
       cl.title,
       cl.description,
       cl.video_url,
       cl.material_url,
       cm.title AS module_title,
       c.course_name
     FROM course_lessons cl
     INNER JOIN course_modules cm ON cm.id = cl.module_id
     INNER JOIN courses c ON c.id = cm.course_id
     WHERE cl.id = $1
       AND cl.module_id = $2
       AND cm.course_id = $3`,
    [lessonIdNumber, moduleIdNumber, courseIdNumber]
  );

  if (result.rows.length === 0) notFound();

  const lesson = result.rows[0];

  return (
    <main className="min-h-screen bg-slate-100">
      <header className="bg-gradient-to-r from-blue-950 to-indigo-900 px-6 py-8 text-white">
        <div className="mx-auto max-w-3xl">
          <Link
            href={`/admin/courses/content/${courseIdNumber}/modules/${moduleIdNumber}`}
            className="text-sm text-blue-200 hover:text-white"
          >
            ← Back to Module Lessons
          </Link>

          <p className="mt-5 text-sm tracking-widest text-blue-200">
            EXELIXI ADMIN PANEL
          </p>

          <h1 className="mt-3 text-3xl font-bold">Edit Lesson</h1>

          <p className="mt-2 text-blue-200">
            {lesson.course_name} / {lesson.module_title}
          </p>
        </div>
      </header>

      <section className="mx-auto max-w-3xl px-6 py-10">
        <div className="rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
          <form
            action="/api/admin/courses/content/lessons/update"
            method="POST"
            className="space-y-6"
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
              value={lessonIdNumber}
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
                defaultValue={lesson.title}
                className="w-full rounded-xl border border-slate-300 px-4 py-3 text-slate-900"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-700">
                Lesson Description
              </label>
              <textarea
                name="description"
                rows={4}
                defaultValue={lesson.description || ""}
                className="w-full rounded-xl border border-slate-300 px-4 py-3 text-slate-900"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-700">
                Video Lecture URL
              </label>
              <input
                type="url"
                name="videoUrl"
                defaultValue={lesson.video_url || ""}
                placeholder="https://www.youtube.com/..."
                className="w-full rounded-xl border border-slate-300 px-4 py-3 text-slate-900"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-700">
                Study Material URL
              </label>
              <input
                type="url"
                name="materialUrl"
                defaultValue={lesson.material_url || ""}
                placeholder="https://example.com/notes.pdf"
                className="w-full rounded-xl border border-slate-300 px-4 py-3 text-slate-900"
              />
            </div>

            <div className="flex flex-wrap gap-3">
              <button
                type="submit"
                className="rounded-xl bg-blue-900 px-6 py-3 font-semibold text-white hover:bg-blue-800"
              >
                Update Lesson
              </button>

              <Link
                href={`/admin/courses/content/${courseIdNumber}/modules/${moduleIdNumber}`}
                className="rounded-xl border border-slate-300 px-6 py-3 font-semibold text-slate-700 hover:bg-slate-50"
              >
                Cancel
              </Link>
            </div>
          </form>
        </div>
      </section>
    </main>
  );
}
