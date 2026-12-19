
import { cookies } from "next/headers";
import { redirect, notFound } from "next/navigation";
import { jwtVerify } from "jose";
import Link from "next/link";
import pool from "@/lib/db";

export const dynamic = "force-dynamic";

type Props = {
  params: Promise<{ studentId: string }>;
};

export default async function StudentAssignCoursePage({ params }: Props) {
  const { studentId } = await params;
  const id = Number(studentId);

  if (!Number.isInteger(id) || id <= 0) {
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

  const studentResult = await pool.query(
    `SELECT id, full_name, email
     FROM students
     WHERE id = $1`,
    [id]
  );

  if (studentResult.rows.length === 0) {
    notFound();
  }

  const student = studentResult.rows[0];

  const [coursesResult, assignedResult] = await Promise.all([
    pool.query(
      `SELECT id, course_name, description
       FROM courses
       ORDER BY course_name ASC`
    ),
    pool.query(
      `SELECT c.id, c.course_name, sc.assigned_at
       FROM student_courses sc
       JOIN courses c ON c.id = sc.course_id
       WHERE sc.student_id = $1
       ORDER BY sc.assigned_at DESC`,
      [id]
    ),
  ]);

  const courses = coursesResult.rows;
  const assignedCourses = assignedResult.rows;

  const assignedIds = new Set(
    assignedCourses.map((course) => Number(course.id))
  );

  return (
    <main className="min-h-screen bg-gray-100">
      <header className="bg-blue-900 px-6 py-6 text-white">
        <h1 className="text-2xl font-bold">
          Exelixi Admin Portal
        </h1>
        <p className="mt-1 text-blue-200">
          Student Course Assignment
        </p>
      </header>

      <section className="mx-auto max-w-5xl px-6 py-10">
        <div className="mb-8 rounded-xl bg-white p-6 shadow">
          <h2 className="text-2xl font-bold text-gray-900">
            {student.full_name}
          </h2>
          <p className="mt-2 text-gray-600">
            {student.email}
          </p>
          <p className="mt-2 text-sm text-gray-500">
            Student ID: {student.id}
          </p>
        </div>

        <div className="mb-8 rounded-xl bg-white p-6 shadow">
          <h3 className="mb-4 text-xl font-bold text-gray-900">
            Available Courses
          </h3>

          {courses.length === 0 ? (
            <p className="text-gray-500">
              No courses available. Please add a course first.
            </p>
          ) : (
            <div className="space-y-4">
              {courses.map((course) => {
                const isAssigned = assignedIds.has(Number(course.id));

                return (
                  <div
                    key={course.id}
                    className="flex flex-wrap items-center justify-between gap-4 rounded-lg border p-4"
                  >
                    <div>
                      <h4 className="font-bold text-blue-800">
                        {course.course_name}
                      </h4>
                      <p className="mt-1 text-sm text-gray-600">
                        {course.description || "No description added."}
                      </p>
                    </div>

                    {isAssigned ? (
                      <span className="rounded-lg bg-green-100 px-4 py-2 text-sm font-semibold text-green-800">
                        Already Assigned
                      </span>
                    ) : (
                      <form action="/api/admin/courses/assign" method="POST">
                        <input
                          type="hidden"
                          name="studentId"
                          value={student.id}
                        />
                        <input
                          type="hidden"
                          name="courseId"
                          value={course.id}
                        />
                        <button
                          type="submit"
                          className="rounded-lg bg-blue-700 px-5 py-2 font-semibold text-white hover:bg-blue-800"
                        >
                          Assign Course
                        </button>
                      </form>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div className="rounded-xl bg-white p-6 shadow">
          <h3 className="mb-4 text-xl font-bold text-gray-900">
            Assigned Courses ({assignedCourses.length})
          </h3>

          {assignedCourses.length === 0 ? (
            <p className="text-gray-500">
              No courses assigned to this student yet.
            </p>
          ) : (
            <ul className="space-y-3">
              {assignedCourses.map((course) => (
                <li
                  key={course.id}
                  className="flex flex-wrap items-center justify-between gap-4 rounded-lg bg-green-50 p-4"
                >
                  <span className="font-medium text-green-800">
                    {course.course_name}
                  </span>

                  <form
                    action="/api/admin/courses/unassign"
                    method="POST"
                  >
                    <input
                      type="hidden"
                      name="studentId"
                      value={student.id}
                    />
                    <input
                      type="hidden"
                      name="courseId"
                      value={course.id}
                    />
                    <button
                      type="submit"
                      className="rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-700"
                    >
                      Unassign Course
                    </button>
                  </form>
                </li>
              ))}
            </ul>
          )}
        </div>

        <Link
          href="/admin/courses/assign"
          className="mt-8 inline-block font-semibold text-blue-700"
        >
          ← Back to Students
        </Link>
      </section>
    </main>
  );
}
