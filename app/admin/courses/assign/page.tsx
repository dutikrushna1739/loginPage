
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { jwtVerify } from "jose";
import Link from "next/link";
import pool from "@/lib/db";

export const dynamic = "force-dynamic";

export default async function AssignCoursesPage() {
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

  const [studentsResult, coursesResult] = await Promise.all([
    pool.query(
      `SELECT id, full_name, email
       FROM students
       ORDER BY created_at DESC`
    ),
    pool.query(
      `SELECT id, course_name
       FROM courses
       ORDER BY course_name ASC`
    ),
  ]);

  const students = studentsResult.rows;
  const courses = coursesResult.rows;

  return (
    <main className="min-h-screen bg-gray-100">
      <header className="bg-blue-900 px-6 py-6 text-white">
        <h1 className="text-2xl font-bold">
          Exelixi Admin Portal
        </h1>
        <p className="mt-1 text-blue-200">
          Assign Courses
        </p>
      </header>

      <section className="mx-auto max-w-6xl px-6 py-10">
        <h2 className="mb-2 text-2xl font-bold text-gray-900">
          Assign Courses to Students
        </h2>

        <p className="mb-8 text-gray-600">
          Select students and available courses.
        </p>

        <div className="mb-8 grid gap-5 sm:grid-cols-2">
          <div className="rounded-xl bg-white p-6 shadow">
            <p className="text-gray-500">Total Students</p>
            <h3 className="mt-2 text-3xl font-bold text-blue-800">
              {students.length}
            </h3>
          </div>

          <div className="rounded-xl bg-white p-6 shadow">
            <p className="text-gray-500">Available Courses</p>
            <h3 className="mt-2 text-3xl font-bold text-blue-800">
              {courses.length}
            </h3>
          </div>
        </div>

        {students.length === 0 ? (
          <div className="rounded-xl bg-white p-8 text-center shadow">
            <h3 className="text-xl font-bold text-gray-800">
              No Students Registered
            </h3>
            <p className="mt-2 text-gray-500">
              Students will appear here after registration.
            </p>
          </div>
        ) : courses.length === 0 ? (
          <div className="rounded-xl bg-white p-8 text-center shadow">
            <h3 className="text-xl font-bold text-gray-800">
              No Courses Available
            </h3>
            <p className="mt-2 text-gray-500">
              Please add a course before assigning it.
            </p>
            <Link
              href="/admin/courses/new"
              className="mt-5 inline-block rounded-lg bg-blue-700 px-5 py-3 font-semibold text-white"
            >
              Add Course
            </Link>
          </div>
        ) : (
          <div className="overflow-hidden rounded-xl bg-white shadow">
            <div className="border-b p-5">
              <h3 className="text-lg font-bold text-gray-900">
                Registered Students
              </h3>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead className="bg-gray-50 text-sm text-gray-600">
                  <tr>
                    <th className="px-5 py-4">Student ID</th>
                    <th className="px-5 py-4">Student Name</th>
                    <th className="px-5 py-4">Email</th>
                    <th className="px-5 py-4">Action</th>
                  </tr>
                </thead>

                <tbody>
                  {students.map((student) => (
                    <tr
                      key={student.id}
                      className="border-t"
                    >
                      <td className="px-5 py-4">
                        {student.id}
                      </td>
                      <td className="px-5 py-4 font-medium">
                        {student.full_name}
                      </td>
                      <td className="px-5 py-4">
                        {student.email}
                      </td>
                      <td className="px-5 py-4">
                        <Link
                          href={`/admin/courses/assign/${student.id}`}
                          className="rounded-lg bg-blue-700 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-800"
                        >
                          Assign Course
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        <Link
          href="/admin/dashboard"
          className="mt-8 inline-block font-semibold text-blue-700"
        >
          ← Back to Admin Dashboard
        </Link>
      </section>
    </main>
  );
}
