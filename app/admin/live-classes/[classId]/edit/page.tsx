
import { cookies } from "next/headers";
import { redirect, notFound } from "next/navigation";
import { jwtVerify } from "jose";
import Link from "next/link";
import pool from "@/lib/db";

export const dynamic = "force-dynamic";

export default async function EditLiveClassPage({
  params,
}: {
  params: Promise<{ classId: string }>;
}) {
  const { classId } = await params;
  const classIdNumber = Number(classId);

  if (!Number.isInteger(classIdNumber) || classIdNumber <= 0) {
    notFound();
  }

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

  const classResult = await pool.query(
    `SELECT id, course_id, title, description, meeting_url,
            scheduled_at, duration_minutes
     FROM live_classes
     WHERE id = $1`,
    [classIdNumber]
  );

  if (classResult.rows.length === 0) {
    notFound();
  }

  const liveClass = classResult.rows[0];

  const date = new Date(liveClass.scheduled_at);

  const localDateTime = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  })
    .format(date)
    .replace(", ", "T");

  return (
    <main className="min-h-screen bg-gray-100 p-6">
      <div className="mx-auto max-w-3xl">
        <div className="mb-8 flex items-center justify-between gap-4">
          <h1 className="text-3xl font-bold text-gray-900">
            Edit Live Class
          </h1>

          <Link
            href="/admin/live-classes"
            className="rounded-lg bg-gray-700 px-5 py-3 font-semibold text-white hover:bg-gray-800"
          >
            Back
          </Link>
        </div>

        <section className="rounded-xl bg-white p-6 shadow">
          <form
            action="/api/admin/live-classes/update"
            method="POST"
            className="grid gap-5"
          >
            <input
              type="hidden"
              name="classId"
              value={liveClass.id}
            />

            <div>
              <label className="mb-2 block font-semibold text-gray-700">
                Select Course
              </label>

              <select
                name="courseId"
                required
                defaultValue={String(liveClass.course_id)}
                className="w-full rounded-lg border border-gray-300 p-3"
              >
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
                defaultValue={liveClass.title}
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
                defaultValue={liveClass.description || ""}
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
                defaultValue={liveClass.meeting_url}
                className="w-full rounded-lg border border-gray-300 p-3"
              />
            </div>

            <div>
              <label className="mb-2 block font-semibold text-gray-700">
                Date and Time (India)
              </label>

              <input
                type="datetime-local"
                name="scheduledAt"
                required
                defaultValue={localDateTime}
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
                required
                defaultValue={liveClass.duration_minutes}
                className="w-full rounded-lg border border-gray-300 p-3"
              />
            </div>

            <button
              type="submit"
              className="rounded-lg bg-blue-700 px-6 py-3 font-bold text-white hover:bg-blue-800"
            >
              Update Live Class
            </button>
          </form>
        </section>
      </div>
    </main>
  );
}
