
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { jwtVerify } from "jose";
import Link from "next/link";
import pool from "@/lib/db";

const items = [
  ["My Profile", "View your personal information", "👤"],
  ["My Courses", "DevOps, AWS, GCP, AI & Cloud", "📚"],
  ["Live Classes", "Join your live classes", "🎥"],
  ["Recorded Classes", "Watch recorded lectures", "▶️"],
  ["Class Schedule", "Check upcoming classes", "📅"],
  ["Attendance", "Track your attendance", "📊"],
  ["Study Materials", "Access notes and resources", "📁"],
  ["Assignments & Projects", "Complete practical work", "💻"],
  ["Placement Updates", "Explore opportunities", "🚀"],
  ["Certificates", "View your certificates", "🏆"],
  ["Call Support", "Get help from our team", "☎️"],
];

export default async function DashboardPage() {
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
    `SELECT full_name, email, profile_photo
     FROM students
     WHERE id = $1`,
    [payload.sub]
  );

  if (result.rows.length === 0) redirect("/login");

  const student = result.rows[0];

  const coursesResult = await pool.query(
    `SELECT c.id, c.course_name, c.description, sc.assigned_at
     FROM student_courses sc
     INNER JOIN courses c ON c.id = sc.course_id
     WHERE sc.student_id = $1
     ORDER BY sc.assigned_at DESC`,
    [payload.sub]
  );

  const assignedCourses = coursesResult.rows;

  return (
    <main className="min-h-screen bg-slate-100">
      <header className="bg-gradient-to-r from-blue-950 to-indigo-900 px-6 py-10 text-white">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-5">

          <div className="flex flex-wrap items-center gap-5">
            {student.profile_photo ? (
              <img
                src={student.profile_photo}
                alt="Student Profile"
                className="h-24 w-24 rounded-full border-4 border-white object-cover shadow-lg"
              />
            ) : (
              <div className="flex h-24 w-24 items-center justify-center rounded-full border-4 border-white bg-white text-4xl font-bold text-blue-900 shadow-lg">
                {student.full_name?.charAt(0)?.toUpperCase() || "S"}
              </div>
            )}

            <div>
              <p className="text-sm tracking-widest text-blue-200">
                EXELIXI LEARNING PLATFORM
              </p>

              <h1 className="mt-3 text-3xl font-bold">
                Welcome, {student.full_name}!
              </h1>

              <p className="mt-2">{student.email}</p>

              <p className="mt-2 text-blue-200">
                Your learning journey starts here.
              </p>

              <Link
                href="/dashboard/profile"
                className="mt-3 inline-block text-sm font-semibold text-yellow-300 hover:text-yellow-200"
              >
                Edit Profile →
              </Link>
            </div>
          </div>

          <form action="/api/logout" method="POST">
            <button
              type="submit"
              className="rounded-xl border border-red-300 bg-red-600 px-6 py-3 font-semibold text-white shadow-sm transition hover:bg-red-700"
            >
              Sign Out ↗
            </button>
          </form>
        </div>
      </header>

      <section className="mx-auto max-w-7xl px-6 py-10">
        <h2 className="text-2xl font-bold text-slate-900">
          Student Dashboard
        </h2>

        <p className="mt-2 text-slate-500">
          Manage your courses, classes and learning activities.
        </p>

        {/* Assigned Courses Section */}
        <div className="mt-8">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-2xl font-bold text-slate-900">
              My Assigned Courses 📚
            </h2>

            <span className="rounded-full bg-blue-100 px-4 py-2 text-sm font-semibold text-blue-800">
              {assignedCourses.length} Courses
            </span>
          </div>

          {assignedCourses.length === 0 ? (
            <div className="mt-5 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <p className="font-semibold text-slate-800">
                No courses assigned yet.
              </p>

              <p className="mt-2 text-sm text-slate-500">
                Your assigned courses will appear here.
              </p>
            </div>
          ) : (
            <div className="mt-5 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {assignedCourses.map((course: {
                id: number;
                course_name: string;
                description: string | null;
              }) => (
                <div
                  key={course.id}
                  className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
                >
                  <div className="text-3xl">📘</div>

                  <h3 className="mt-4 text-lg font-bold text-blue-900">
                    {course.course_name}
                  </h3>

                  <p className="mt-2 text-sm text-slate-500">
                    {course.description || "Start learning this course."}
                  </p>

                  <p className="mt-5 text-sm font-semibold text-green-700">
                    ✓ Assigned to you
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Dashboard Cards */}
        <h2 className="mt-12 text-2xl font-bold text-slate-900">
          Learning Activities
        </h2>

        <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {items.map(([title, description, icon]) => (
            <Link
              key={title}
              href={
                title === "My Profile"
                  ? "/dashboard/profile"
                  : title === "My Courses"
                  ? "/dashboard/courses"
                  : title === "Live Classes"
                  ? "/dashboard/live-classes"
                  : "/dashboard"
              }
              className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-lg"
            >
              <div className="text-3xl">{icon}</div>

              <h3 className="mt-4 text-lg font-bold text-blue-900">
                {title}
              </h3>

              <p className="mt-2 text-sm text-slate-500">
                {description}
              </p>

              <p className="mt-5 text-sm font-semibold text-blue-700">
                {title === "My Profile"
                  ? "View Profile →"
                  : title === "My Courses"
                  ? "View Courses →"
                  : title === "Live Classes"
                  ? "Join Live Classes →"
                  : "Coming soon →"}
              </p>
            </Link>
          ))}
        </div>
      </section>
    </main>
  );
}
