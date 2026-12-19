
import { cookies } from "next/headers";
import { redirect, notFound } from "next/navigation";
import { jwtVerify } from "jose";
import Link from "next/link";
import pool from "@/lib/db";

export const dynamic = "force-dynamic";

export default async function EditModulePage({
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

  const result = await pool.query(
    `SELECT cm.id, cm.title, cm.description, cm.course_id,
            c.course_name
     FROM course_modules cm
     JOIN courses c ON c.id = cm.course_id
     WHERE cm.id = $1 AND cm.course_id = $2`,
    [moduleIdNumber, courseIdNumber]
  );

  if (result.rows.length === 0) notFound();

  const module = result.rows[0];

  return (
    <main className="min-h-screen bg-slate-100">
      <header className="bg-blue-950 px-6 py-8 text-white">
        <div className="mx-auto max-w-3xl">
          <Link
            href={`/admin/courses/content/${courseIdNumber}`}
            className="text-sm text-blue-200 hover:text-white"
          >
            ← Back to Course Modules
          </Link>

          <h1 className="mt-5 text-3xl font-bold">Edit Module</h1>
          <p className="mt-2 text-blue-200">{module.course_name}</p>
        </div>
      </header>

      <section className="mx-auto max-w-3xl px-6 py-10">
        <div className="rounded-2xl bg-white p-8 shadow-sm">
          <form
            action="/api/admin/courses/content/modules/update"
            method="POST"
            className="space-y-6"
          >
            <input type="hidden" name="courseId" value={courseIdNumber} />
            <input type="hidden" name="moduleId" value={moduleIdNumber} />

            <div>
              <label className="mb-2 block font-semibold text-slate-700">
                Module Title
              </label>
              <input
                type="text"
                name="title"
                required
                maxLength={200}
                defaultValue={module.title}
                className="w-full rounded-xl border border-slate-300 px-4 py-3 text-slate-900"
              />
            </div>

            <div>
              <label className="mb-2 block font-semibold text-slate-700">
                Module Description
              </label>
              <textarea
                name="description"
                rows={5}
                defaultValue={module.description || ""}
                className="w-full rounded-xl border border-slate-300 px-4 py-3 text-slate-900"
              />
            </div>

            <div className="flex flex-wrap gap-3">
              <button
                type="submit"
                className="rounded-xl bg-blue-900 px-6 py-3 font-semibold text-white hover:bg-blue-800"
              >
                Update Module
              </button>

              <Link
                href={`/admin/courses/content/${courseIdNumber}`}
                className="rounded-xl border border-slate-300 px-6 py-3 font-semibold text-slate-700"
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
