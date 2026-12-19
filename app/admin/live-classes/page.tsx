
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { jwtVerify } from "jose";
import Link from "next/link";
import pool from "@/lib/db";

export const dynamic = "force-dynamic";

export default async function LiveClassesPage() {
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

  const coursesResult = await pool.query(
    "SELECT id, course_name FROM courses ORDER BY course_name"
  );

  const classesResult = await pool.query(`
    SELECT
      lc.id,
      lc.title,
      lc.description,
      lc.meeting_url,
      lc.scheduled_at,
      lc.duration_minutes,
      c.course_name
    FROM live_classes lc
    JOIN courses c ON c.id = lc.course_id
    ORDER BY lc.scheduled_at DESC
  `);

  return (
    <main className="min-h-screen bg-gray-100 p-6">
      <div className="mx-auto max-w-6xl">

        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">
              Live Class Management
            </h1>
            <p className="mt-2 text-gray-600">
              Create and manage online live training classes.
            </p>
          </div>

          <Link
            href="/admin/dashboard"
            className="rounded-lg bg-blue-900 px-5 py-3 font-semibold text-white hover:bg-blue-800"
          >
            Back to Dashboard
          </Link>
        </div>

        <section className="rounded-xl bg-white p-6 shadow">
          <h2 className="mb-6 text-xl font-bold text-gray-900">
            Schedule New Live Class
          </h2>

          <form
            action="/api/admin/live-classes"
            method="POST"
            className="grid gap-5"
          >
            <div>
              <label className="mb-2 block font-semibold text-gray-700">
                Select Course
              </label>

              <select
                name="courseId"
                required
                className="w-full rounded-lg border border-gray-300 p-3"
                defaultValue=""
              >
                <option value="" disabled>
                  Select a course
                </option>

                {coursesResult.rows.map((course) => (
                  <option key={course.id} value={course.id}>
                    {course.course_name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-2 block font-semibold text-gray-700">
                Class Title
              </label>

              <input
                name="title"
                required
                maxLength={200}
                placeholder="Example: Live DevOps Training Class"
                className="w-full rounded-lg border border-gray-300 p-3"
              />
            </div>

            <div>
              <label className="mb-2 block font-semibold text-gray-700">
                Description
              </label>

              <textarea
                name="description"
                rows={3}
                placeholder="Enter class details"
                className="w-full rounded-lg border border-gray-300 p-3"
              />
            </div>

            <div>
              <label className="mb-2 block font-semibold text-gray-700">
                Google Meet / Zoom Link
              </label>

              <input
                type="url"
                name="meetingUrl"
                required
                placeholder="https://meet.google.com/..."
                className="w-full rounded-lg border border-gray-300 p-3"
              />
            </div>

            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <label className="mb-2 block font-semibold text-gray-700">
                  Date and Time
                </label>

                <input
                  type="datetime-local"
                  name="scheduledAt"
                  required
                  className="w-full rounded-lg border border-gray-300 p-3"
                />
              </div>

              <div>
                <label className="mb-2 block font-semibold text-gray-700">
                  Duration (Minutes)
                </label>

                <input
                  type="number"
                  name="durationMinutes"
                  min="1"
                  max="600"
                  defaultValue="60"
                  required
                  className="w-full rounded-lg border border-gray-300 p-3"
                />
              </div>
            </div>

            <button
              type="submit"
              className="rounded-lg bg-blue-700 px-6 py-3 font-bold text-white hover:bg-blue-800"
            >
              Schedule Live Class
            </button>
          </form>
        </section>

        <section className="mt-10 rounded-xl bg-white p-6 shadow">
          <h2 className="mb-6 text-xl font-bold text-gray-900">
            Scheduled Live Classes
          </h2>

          {classesResult.rows.length === 0 ? (
            <p className="text-gray-500">
              No live classes scheduled yet.
            </p>
          ) : (
            <div className="space-y-4">
              {classesResult.rows.map((liveClass) => (
                <div
                  key={liveClass.id}
                  className="rounded-lg border border-gray-200 p-5"
                >
                  <h3 className="text-lg font-bold text-blue-900">
                    {liveClass.title}
                  </h3>

                  <p className="mt-2 text-sm text-gray-600">
                    Course: {liveClass.course_name}
                  </p>

                  <p className="mt-2 text-sm text-gray-600">
                    Date:{" "}
                    {new Date(liveClass.scheduled_at).toLocaleString(
                      "en-IN",
                      {
                        dateStyle: "medium",
                        timeStyle: "short",
                        timeZone: "Asia/Kolkata",
                      }
                    )}
                  </p>

                  <p className="mt-1 text-sm text-gray-600">
                    Duration: {liveClass.duration_minutes} minutes
                  </p>

                  {liveClass.description && (
                    <p className="mt-2 text-gray-700">
                      {liveClass.description}
                    </p>
                  )}

                  <a
                    href={liveClass.meeting_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-4 inline-block font-semibold text-blue-700 hover:underline"
                  >
                    Open Meeting Link →
                  </a>

                  <div className="mt-5 flex flex-wrap gap-3 border-t pt-4">
                    <Link
                      href={`/admin/live-classes/${liveClass.id}/edit`}
                      className="rounded-lg bg-blue-700 px-5 py-2 font-semibold text-white hover:bg-blue-800"
                    >
                      Edit Class
                    </Link>

                    <form
                      action="/api/admin/live-classes/delete"
                      method="POST"
                    >
                      <input
                        type="hidden"
                        name="classId"
                        value={liveClass.id}
                      />

                      <button
                        type="submit"
                        className="rounded-lg bg-red-600 px-5 py-2 font-semibold text-white hover:bg-red-700"
                      >
                        Delete Class
                      </button>
                    </form>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
