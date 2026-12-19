
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { jwtVerify } from "jose";
import Link from "next/link";
import pool from "@/lib/db";

export const dynamic = "force-dynamic";

export default async function StaffDashboardPage() {
  const cookieStore = await cookies();
  const token = cookieStore.get("staff_session")?.value;

  if (!token) redirect("/staff/login");

  let adminId: string;

  try {
    const secret = process.env.SESSION_SECRET;

    if (!secret) throw new Error("SESSION_SECRET is missing");

    const { payload } = await jwtVerify(
      token,
      new TextEncoder().encode(secret)
    );

    if (payload.role !== "staff_admin" || !payload.sub) {
      redirect("/staff/login");
    }

    adminId = String(payload.sub);
  } catch {
    redirect("/staff/login");
  }

  const result = await pool.query(
    `SELECT id, full_name, email, mobile, role
     FROM admins
     WHERE id = $1 AND role = 'admin'`,
    [adminId]
  );

  if (result.rows.length === 0) redirect("/staff/login");

  const admin = result.rows[0];

  async function logout() {
    "use server";

    const cookieStore = await cookies();
    cookieStore.set("staff_session", "", {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: 0,
    });

    redirect("/staff/login");
  }

  const features = [
    {
      title: "Manage Students",
      description: "View and manage registered students.",
      href: "/admin/students",
      icon: "👨‍🎓",
    },
    {
      title: "Manage Courses",
      description: "View and manage training courses.",
      href: "/admin/courses",
      icon: "📚",
    },
    {
      title: "Assign Courses",
      description: "Assign courses to students.",
      href: "/admin/courses/assign",
      icon: "📝",
    },
    {
      title: "Course Content",
      description: "Manage modules and lessons.",
      href: "/admin/courses/content",
      icon: "📖",
    },
    {
      title: "Assignments",
      description: "Manage course assignments.",
      href: "/admin/courses/assignments",
      icon: "📋",
    },
    {
      title: "Live Classes",
      description: "Manage live training sessions.",
      href: "/admin/live-classes",
      icon: "🎥",
    },
  ];

  return (
    <main className="min-h-screen bg-slate-100">
      <header className="bg-slate-950 px-6 py-5 text-white shadow-lg">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-extrabold tracking-wide">
              EXELIXI
            </h1>
            <p className="text-sm text-slate-300">
              Staff Admin Dashboard
            </p>
          </div>

          <form action={logout}>
            <button
              type="submit"
              className="rounded-lg bg-red-600 px-5 py-2 font-semibold hover:bg-red-700"
            >
              Logout
            </button>
          </form>
        </div>
      </header>

      <section className="mx-auto max-w-7xl px-6 py-10">
        <div className="mb-8 rounded-2xl bg-white p-7 shadow-sm">
          <p className="text-sm font-semibold text-blue-700">
            STAFF ADMIN PORTAL
          </p>

          <h2 className="mt-2 text-3xl font-bold text-slate-900">
            Welcome, {admin.full_name}!
          </h2>

          <p className="mt-2 text-slate-500">
            You are logged in as a Staff Admin.
          </p>

          <div className="mt-5 grid gap-3 text-sm text-slate-600 sm:grid-cols-2">
            <p>
              <strong>Name:</strong> {admin.full_name}
            </p>
            <p>
              <strong>Email:</strong> {admin.email}
            </p>
            <p>
              <strong>Mobile:</strong> {admin.mobile || "Not added"}
            </p>
            <p>
              <strong>Role:</strong> Staff Admin
            </p>
          </div>
        </div>

        <h2 className="mb-5 text-2xl font-bold text-slate-900">
          Management Features
        </h2>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {features.map((feature) => (
            <Link
              key={feature.title}
              href={feature.href}
              className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-lg"
            >
              <div className="mb-4 text-4xl">{feature.icon}</div>
              <h3 className="text-lg font-bold text-slate-900">
                {feature.title}
              </h3>
              <p className="mt-2 text-sm text-slate-500">
                {feature.description}
              </p>
              <p className="mt-4 text-sm font-bold text-blue-700">
                Open Feature →
              </p>
            </Link>
          ))}
        </div>

        <p className="mt-10 text-center text-xs text-slate-400">
          Developed by Dutikrushna Naik
        </p>
      </section>
    </main>
  );
}
