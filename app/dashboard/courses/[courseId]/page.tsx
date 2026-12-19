
import { cookies } from "next/headers";
import { redirect, notFound } from "next/navigation";
import { jwtVerify } from "jose";
import Link from "next/link";
import pool from "@/lib/db";

type Module = {
  id: number;
  title: string;
  description: string | null;
  position: number;
};

type Lesson = {
  id: number;
  module_id: number;
  title: string;
  description: string | null;
  video_url: string | null;
  material_url: string | null;
  position: number;
};

type Assignment = {
  id: number;
  title: string;
  description: string | null;
  due_date: string | null;
};

export default async function CourseLearningPage({
  params,
}: {
  params: Promise<{ courseId: string }>;
}) {
  const { courseId } = await params;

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

  const courseIdNumber = Number(courseId);

  if (!Number.isInteger(courseIdNumber) || courseIdNumber <= 0) {
    notFound();
  }

  const result = await pool.query(
    `SELECT c.id, c.course_name, c.description, sc.assigned_at
     FROM student_courses sc
     INNER JOIN courses c ON c.id = sc.course_id
     WHERE sc.student_id = $1 AND c.id = $2`,
    [payload.sub, courseIdNumber]
  );

  if (result.rows.length === 0) {
    notFound();
  }

  const course = result.rows[0];

  // Get course modules
  const modulesResult = await pool.query(
    `SELECT id, title, description, position
     FROM course_modules
     WHERE course_id = $1
     ORDER BY position ASC, created_at ASC`,
    [courseIdNumber]
  );

  const modules: Module[] = modulesResult.rows;

  // Get lessons belonging to this course
  const lessonsResult = await pool.query(
    `SELECT
       cl.id,
       cl.module_id,
       cl.title,
       cl.description,
       cl.video_url,
       cl.material_url,
       cl.position
     FROM course_lessons cl
     INNER JOIN course_modules cm ON cm.id = cl.module_id
     WHERE cm.course_id = $1
     ORDER BY cm.position ASC, cl.position ASC, cl.created_at ASC`,
    [courseIdNumber]
  );

  const lessons: Lesson[] = lessonsResult.rows;

  // Get course assignments
  const assignmentsResult = await pool.query(
    `SELECT id, title, description, due_date
     FROM course_assignments
     WHERE course_id = $1
     ORDER BY created_at DESC`,
    [courseIdNumber]
  );

  const assignments: Assignment[] = assignmentsResult.rows;

  return (
    <main className="min-h-screen bg-slate-100">
      <header className="bg-gradient-to-r from-blue-950 to-indigo-900 px-6 py-10 text-white">
        <div className="mx-auto max-w-7xl">
          <Link
            href="/dashboard/courses"
            className="text-sm text-blue-200 hover:text-white"
          >
            ← Back to My Courses
          </Link>

          <p className="mt-6 text-sm tracking-widest text-blue-200">
            EXELIXI LEARNING PLATFORM
          </p>

          <h1 className="mt-4 text-3xl font-bold">
            {course.course_name}
          </h1>

          <p className="mt-3 max-w-2xl text-blue-100">
            {course.description || "Welcome to your learning journey."}
          </p>

          <div className="mt-6 inline-block rounded-full bg-green-500/20 px-4 py-2 text-sm font-semibold text-green-200">
            ✓ Course Assigned
          </div>
        </div>
      </header>

      <section className="mx-auto max-w-7xl px-6 py-10">

        {/* Course Overview */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="text-2xl font-bold text-slate-900">
            Course Overview
          </h2>

          <p className="mt-3 leading-7 text-slate-600">
            Welcome to {course.course_name}. Access your course modules,
            live classes, video lectures, study materials and assignments
            from this learning dashboard.
          </p>

          <div className="mt-5 grid grid-cols-2 gap-4 sm:grid-cols-3">
            <div className="rounded-xl bg-blue-50 p-4">
              <p className="text-2xl font-bold text-blue-900">
                {modules.length}
              </p>
              <p className="text-sm text-slate-600">Modules</p>
            </div>

            <div className="rounded-xl bg-green-50 p-4">
              <p className="text-2xl font-bold text-green-900">
                {lessons.length}
              </p>
              <p className="text-sm text-slate-600">Lessons</p>
            </div>

            <div className="rounded-xl bg-purple-50 p-4">
              <p className="text-2xl font-bold text-purple-900">
                {assignments.length}
              </p>
              <p className="text-sm text-slate-600">Assignments</p>
            </div>
          </div>
        </div>

        {/* Course Modules */}
        <h2 className="mt-10 text-2xl font-bold text-slate-900">
          Course Modules & Lessons
        </h2>

        {modules.length === 0 ? (
          <div className="mt-5 rounded-2xl border border-slate-200 bg-white p-8 text-center">
            <div className="text-4xl">📚</div>
            <h3 className="mt-3 font-bold text-slate-800">
              Modules Coming Soon
            </h3>
            <p className="mt-2 text-sm text-slate-500">
              Your instructor will add course modules here.
            </p>
          </div>
        ) : (
          <div className="mt-6 space-y-6">
            {modules.map((module, index) => {
              const moduleLessons = lessons.filter(
                (lesson) => lesson.module_id === module.id
              );

              return (
                <div
                  key={module.id}
                  className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm"
                >
                  <div className="bg-blue-50 p-6">
                    <p className="text-sm font-semibold text-blue-700">
                      MODULE {index + 1}
                    </p>

                    <h3 className="mt-2 text-xl font-bold text-blue-950">
                      {module.title}
                    </h3>

                    <p className="mt-2 text-sm leading-6 text-slate-600">
                      {module.description || "Module description not available."}
                    </p>

                    <p className="mt-3 text-sm font-semibold text-blue-800">
                      {moduleLessons.length} Lessons
                    </p>
                  </div>

                  <div className="space-y-4 p-6">
                    {moduleLessons.length === 0 ? (
                      <p className="text-sm text-slate-500">
                        Lessons will be added soon.
                      </p>
                    ) : (
                      moduleLessons.map((lesson, lessonIndex) => (
                        <div
                          key={lesson.id}
                          className="rounded-xl border border-slate-200 p-5"
                        >
                          <div className="flex items-start gap-4">
                            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-blue-100 font-bold text-blue-900">
                              {lessonIndex + 1}
                            </div>

                            <div className="min-w-0 flex-1">
                              <h4 className="font-bold text-slate-900">
                                {lesson.title}
                              </h4>

                              <p className="mt-2 text-sm leading-6 text-slate-500">
                                {lesson.description || "No description available."}
                              </p>

                              {lesson.video_url && (
                                <a
                                  href={lesson.video_url}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="mt-4 inline-block rounded-lg bg-blue-900 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-800"
                                >
                                  🎥 Join / Watch Lesson →
                                </a>
                              )}

                              {lesson.material_url && (
                                <div>
                                  <a
                                    href={lesson.material_url}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="mt-3 inline-block rounded-lg bg-green-100 px-4 py-2 text-sm font-semibold text-green-800 hover:bg-green-200"
                                  >
                                    📁 Open Study Material →
                                  </a>
                                </div>
                              )}
                            </div>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Assignments */}
        <h2 className="mt-12 text-2xl font-bold text-slate-900">
          Course Assignments
        </h2>

        {assignments.length === 0 ? (
          <div className="mt-5 rounded-2xl border border-slate-200 bg-white p-8 text-center">
            <div className="text-4xl">📝</div>
            <h3 className="mt-3 font-bold text-slate-800">
              No Assignments Yet
            </h3>
            <p className="mt-2 text-sm text-slate-500">
              Your instructor will add assignments here.
            </p>
          </div>
        ) : (
          <div className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-2">
            {assignments.map((assignment) => (
              <div
                key={assignment.id}
                className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
              >
                <div className="text-3xl">📝</div>

                <h3 className="mt-4 text-lg font-bold text-blue-900">
                  {assignment.title}
                </h3>

                <p className="mt-2 text-sm leading-6 text-slate-600">
                  {assignment.description || "No assignment description available."}
                </p>

                {assignment.due_date && (
                  <p className="mt-4 text-sm font-semibold text-amber-700">
                    Due Date:{" "}
                    {new Date(assignment.due_date).toLocaleDateString("en-IN")}
                  </p>
                )}
              </div>
            ))}
          </div>
        )}

        <div className="mt-10">
          <Link
            href="/dashboard"
            className="inline-block rounded-xl bg-blue-900 px-6 py-3 font-semibold text-white transition hover:bg-blue-800"
          >
            Back to Dashboard
          </Link>
        </div>
      </section>
    </main>
  );
}
