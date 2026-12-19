
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { jwtVerify } from "jose";
import Link from "next/link";
import pool from "@/lib/db";

export const dynamic = "force-dynamic";

export default async function AdminDashboardPage() {
  const cookieStore = await cookies();
  const token = cookieStore.get("admin_session")?.value;

  if (!token) redirect("/admin/login");

  const secret = process.env.SESSION_SECRET;
  if (!secret) redirect("/admin/login");

  let adminId: string;

  try {
    const secretKey = new TextEncoder().encode(secret);
    const { payload } = await jwtVerify(token, secretKey);

    if (payload.role !== "admin" || !payload.sub) {
      redirect("/admin/login");
    }

    adminId = payload.sub;
  } catch {
    redirect("/admin/login");
  }

  const adminResult = await pool.query(
    `SELECT id, full_name, email, role
     FROM admins
     WHERE id = $1`,
    [adminId]
  );

  if (adminResult.rows.length === 0) {
    redirect("/admin/login");
  }

  const admin = adminResult.rows[0];

  // Only Super Admin can access this dashboard.
  if (admin.role !== "super_admin") {
    redirect("/staff/dashboard");
  }

  const studentResult = await pool.query(
    "SELECT COUNT(*) FROM students"
  );
  const totalStudents = Number(studentResult.rows[0].count);

  const courseResult = await pool.query(
    "SELECT COUNT(*) FROM courses"
  );
  const totalCourses = Number(courseResult.rows[0].count);

  const assignmentResult = await pool.query(
    "SELECT COUNT(*) FROM course_assignments"
  );
  const totalAssignments = Number(assignmentResult.rows[0].count);

  const moduleResult = await pool.query(
    "SELECT COUNT(*) FROM course_modules"
  );
  const totalModules = Number(moduleResult.rows[0].count);

  const lessonResult = await pool.query(
    "SELECT COUNT(*) FROM course_lessons"
  );
  const totalLessons = Number(lessonResult.rows[0].count);

  const dashboardCards = [
    {
      title: "Registered Students",
      description: "View and manage all registered students.",
      count: totalStudents,
      href: "/admin/students",
      action: "View students",
    },
    {
      title: "Manage Courses",
      description: "Add, view and manage all training courses.",
      count: totalCourses,
      href: "/admin/courses",
      action: "Manage courses",
    },
    {
      title: "Assign Courses",
      description: "Assign courses to registered students.",
      href: "/admin/courses/assign",
      action: "Assign courses",
    },
    {
      title: "Course Content Management",
      description:
        "Create and manage course modules, lessons and study materials.",
      count: totalModules,
      href: "/admin/courses/content",
      action: "Manage course content",
      extra: `Total lessons: ${totalLessons}`,
    },
    {
      title: "Assignment Management",
      description:
        "Add, edit and delete assignments and update due dates.",
      count: totalAssignments,
      href: "/admin/courses/assignments",
      action: "Manage assignments",
    },
  ];

  const additionalFeatures = [
    {
      title: "Placement Management",
      description:
        "Manage placement opportunities and company updates.",
    },
    {
      title: "Student Progress",
      description:
        "Monitor student learning and course progress.",
    },
    {
      title: "Admin Settings",
      description:
        "Manage administrator profile, password, company information and preferences.",
      href: "/admin/settings",
      action: "Open Settings",
    },
    {
      title: "Company Profile",
      description:
        "Manage Exelixi company information and contact details.",
      href: "/admin/settings/company",
      action: "Manage Company Profile",
    },
    {
      title: "Attendance Management",
      description:
        "Monitor student attendance records.",
    },
    {
      title: "Certificate Management",
      description:
        "Manage student course completion certificates.",
    },
  ];

  return (
    <main className="min-h-screen bg-gray-100">
      <header className="flex flex-wrap items-center justify-between gap-5 bg-blue-900 px-6 py-6 text-white">
        <div>
          <h1 className="text-2xl font-bold">
            Exelixi Admin Portal
          </h1>
          <p className="mt-1 text-blue-200">
            Super Admin Dashboard
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <span className="rounded-full bg-purple-700 px-4 py-2 text-sm font-semibold">
            SUPER ADMIN
          </span>

          <form action="/api/admin/logout" method="POST">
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
        <div className="rounded-xl bg-white p-8 shadow">
          <h2 className="text-2xl font-bold text-gray-900">
            Welcome, {admin.full_name}!
          </h2>

          <p className="mt-2 text-gray-600">
            Welcome to your Exelixi Super Admin Dashboard.
          </p>

          <p className="mt-4 text-sm text-gray-500">
            Admin Email: {admin.email}
          </p>

          <p className="mt-2 text-sm font-semibold text-purple-700">
            Account Role: Super Admin
          </p>
        </div>

        <div className="mt-8 rounded-xl border-2 border-purple-300 bg-purple-50 p-6 shadow">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="text-xl font-bold text-purple-900">
                Super Admin Control
              </h2>
              <p className="mt-2 text-sm text-purple-800">
                Create new administrators and manage existing Admin access.
              </p>
            </div>

            <Link
              href="/admin/management"
              className="rounded-xl bg-purple-700 px-6 py-3 font-semibold text-white transition hover:bg-purple-800"
            >
              Manage Admins →
            </Link>
          </div>
        </div>

        <div className="mt-8">
          <h2 className="mb-5 text-xl font-bold text-gray-900">
            Main Management
          </h2>

          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {dashboardCards.map((card) => (
              <Link
                key={card.title}
                href={card.href}
                className="rounded-xl bg-white p-6 shadow transition hover:-translate-y-1 hover:shadow-lg"
              >
                <h3 className="text-lg font-bold text-blue-800">
                  {card.title}
                </h3>

                {card.count !== undefined && (
                  <p className="mt-3 text-3xl font-bold text-gray-900">
                    {card.count}
                  </p>
                )}

                <p className="mt-3 text-sm text-gray-600">
                  {card.description}
                </p>

                {card.extra && (
                  <p className="mt-2 text-sm text-gray-600">
                    {card.extra}
                  </p>
                )}

                <p className="mt-4 text-sm font-semibold text-blue-700">
                  {card.action} →
                </p>
              </Link>
            ))}

            <Link
              href="/admin/live-classes"
              className="rounded-xl border-2 border-blue-200 bg-blue-50 p-6 shadow transition hover:-translate-y-1 hover:border-blue-500 hover:shadow-lg"
            >
              <h3 className="text-lg font-bold text-blue-900">
                Live Class Management
              </h3>

              <p className="mt-3 text-sm text-gray-700">
                Schedule Google Meet or Zoom classes, manage meeting
                links and view scheduled classes.
              </p>

              <p className="mt-4 text-sm font-semibold text-blue-800">
                Manage Live Classes →
              </p>
            </Link>
          </div>
        </div>

        <div className="mt-10">
          <h2 className="mb-5 text-xl font-bold text-gray-900">
            Additional Management Features
          </h2>

          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {additionalFeatures.map((feature) =>
              feature.href ? (
                <Link
                  key={feature.title}
                  href={feature.href}
                  className="rounded-xl border-2 border-blue-200 bg-white p-6 shadow transition hover:-translate-y-1 hover:border-blue-500 hover:shadow-lg"
                >
                  <h3 className="text-lg font-bold text-blue-800">
                    {feature.title}
                  </h3>

                  <p className="mt-3 text-sm text-gray-600">
                    {feature.description}
                  </p>

                  <p className="mt-4 text-sm font-semibold text-blue-700">
                    {feature.action} →
                  </p>
                </Link>
              ) : (
                <div
                  key={feature.title}
                  className="rounded-xl bg-white p-6 shadow"
                >
                  <h3 className="text-lg font-bold text-gray-800">
                    {feature.title}
                  </h3>

                  <p className="mt-3 text-sm text-gray-600">
                    {feature.description}
                  </p>

                  <p className="mt-4 text-sm font-semibold text-gray-400">
                    Coming soon
                  </p>
                </div>
              )
            )}
          </div>
        </div>
      </section>
    </main>
  );
}
