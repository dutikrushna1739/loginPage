
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { jwtVerify } from "jose";
import pool from "@/lib/db";
import Link from "next/link";

export const dynamic = "force-dynamic";

export default async function StudentLiveClassesPage() {
  const cookieStore = await cookies();
  const token = cookieStore.get("student_session")?.value;

  if (!token) redirect("/login");

  const secret = process.env.SESSION_SECRET;
  if (!secret) redirect("/login");

  let studentId: string;

  try {
    const secretKey = new TextEncoder().encode(secret);
    const { payload } = await jwtVerify(token, secretKey);

    if (payload.role !== "student" || !payload.sub) {
      redirect("/login");
    }

    studentId = payload.sub;
  } catch {
    redirect("/login");
  }

  const result = await pool.query(
    `SELECT
       lc.id,
       lc.title,
       lc.description,
       lc.meeting_url,
       lc.scheduled_at,
       lc.duration_minutes,
       c.course_name
     FROM live_classes lc
     INNER JOIN courses c ON c.id = lc.course_id
     INNER JOIN student_courses sc ON sc.course_id = lc.course_id
     WHERE sc.student_id = $1
       AND lc.scheduled_at >= NOW()
     ORDER BY lc.scheduled_at ASC`,
    [studentId]
  );

  return (
    <main className="min-h-screen bg-gray-100 px-6 py-10">
      <div className="mx-auto max-w-5xl">

        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">
              My Live Classes
            </h1>

            <p className="mt-2 text-gray-600">
              View your upcoming online training sessions.
            </p>
          </div>

          <Link
            href="/dashboard"
            className="rounded-lg bg-blue-900 px-5 py-3 font-semibold text-white hover:bg-blue-800"
          >
            Back to Dashboard
          </Link>
        </div>

        {result.rows.length === 0 ? (
          <div className="rounded-xl bg-white p-10 text-center shadow">
            <h2 className="text-xl font-bold text-gray-800">
              No Upcoming Live Classes
            </h2>

            <p className="mt-3 text-gray-600">
              Your upcoming live training sessions will appear here.
            </p>
          </div>
        ) : (
          <div className="space-y-5">
            {result.rows.map((liveClass) => (
              <div
                key={liveClass.id}
                className="rounded-xl bg-white p-6 shadow"
              >
                <span className="rounded-full bg-green-100 px-3 py-1 text-sm font-semibold text-green-800">
                  Upcoming Class
                </span>

                <h2 className="mt-4 text-xl font-bold text-blue-900">
                  {liveClass.title}
                </h2>

                <p className="mt-2 text-gray-600">
                  Course: {liveClass.course_name}
                </p>

                {liveClass.description && (
                  <p className="mt-3 text-gray-700">
                    {liveClass.description}
                  </p>
                )}

                <div className="mt-4 space-y-2 text-sm text-gray-600">
                  <p>
                    Date and Time:{" "}
                    {new Date(liveClass.scheduled_at).toLocaleString(
                      "en-IN",
                      {
                        dateStyle: "full",
                        timeStyle: "short",
                        timeZone: "Asia/Kolkata",
                      }
                    )}
                  </p>

                  <p>
                    Duration: {liveClass.duration_minutes} minutes
                  </p>
                </div>

                <a
                  href={liveClass.meeting_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-6 inline-block rounded-lg bg-green-600 px-6 py-3 font-bold text-white hover:bg-green-700"
                >
                  Join Live Class ↗
                </a>
              </div>
            ))}
          </div>
        )}

      </div>
    </main>
  );
}
