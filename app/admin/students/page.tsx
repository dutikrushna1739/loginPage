
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { jwtVerify } from "jose";
import Link from "next/link";
import pool from "@/lib/db";

export const dynamic = "force-dynamic";

export default async function ManageStudentsPage() {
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

  const adminCheck = await pool.query(
    "SELECT id FROM admins WHERE id = $1",
    [adminId]
  );

  if (adminCheck.rows.length === 0) {
    redirect("/admin/login");
  }

  const result = await pool.query(`
    SELECT
      s.id,
      s.full_name,
      s.email,
      s.mobile,
      s.profile_photo,
      s.created_at,

      cp.date_of_birth,
      cp.gender,
      cp.address,
      cp.city,
      cp.state,
      cp.pincode,

      cp.highest_qualification,
      cp.degree,
      cp.stream,
      cp.college_name,
      cp.university_name,
      cp.passing_year,
      cp.percentage,

      cp.experience_type,
      cp.company_name,
      cp.job_role,
      cp.experience_years,
      cp.work_description,

      cp.desired_job_role,
      cp.preferred_location,
      cp.expected_ctc,
      cp.skills,
      cp.actively_looking,
      cp.profile_completed

    FROM students s
    LEFT JOIN student_career_profiles cp
      ON cp.student_id = s.id
    ORDER BY s.created_at DESC
  `);

  const students = result.rows;

  function show(value: unknown) {
    if (value === null || value === undefined || value === "") {
      return "Not provided";
    }
    return String(value);
  }

  function Section({
    title,
    children,
  }: {
    title: string;
    children: React.ReactNode;
  }) {
    return (
      <section className="rounded-xl border border-gray-200 bg-gray-50 p-5">
        <h3 className="mb-4 border-b border-gray-200 pb-3 text-lg font-bold text-blue-900">
          {title}
        </h3>
        <div className="grid gap-4 sm:grid-cols-2">
          {children}
        </div>
      </section>
    );
  }

  function Detail({
    label,
    value,
  }: {
    label: string;
    value: unknown;
  }) {
    return (
      <div>
        <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">
          {label}
        </p>
        <p className="mt-1 break-words text-sm font-medium text-gray-800">
          {show(value)}
        </p>
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-gray-100">
      <header className="bg-blue-900 px-6 py-6 text-white">
        <div className="mx-auto max-w-7xl">
          <h1 className="text-2xl font-bold">
            Exelixi Admin Portal
          </h1>
          <p className="mt-1 text-blue-200">
            Student Management
          </p>
        </div>
      </header>

      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
        <Link
          href="/admin/dashboard"
          className="inline-flex rounded-lg bg-blue-700 px-5 py-3 font-semibold text-white hover:bg-blue-800"
        >
          ← Back to Dashboard
        </Link>

        <div className="mt-8 rounded-xl bg-white p-5 shadow sm:p-7">
          <div className="mb-7 flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="text-2xl font-bold text-gray-800">
                Registered Students
              </h2>
              <p className="mt-1 text-gray-500">
                View student personal, education and career details.
              </p>
            </div>

            <div className="rounded-lg bg-blue-100 px-5 py-3">
              <p className="text-sm text-blue-700">
                Total Students
              </p>
              <p className="text-2xl font-bold text-blue-900">
                {students.length}
              </p>
            </div>
          </div>

          {students.length === 0 ? (
            <div className="rounded-lg bg-gray-50 py-12 text-center text-gray-500">
              No students registered yet.
            </div>
          ) : (
            <div className="space-y-5">
              {students.map((student) => (
                <details
                  key={student.id}
                  className="overflow-hidden rounded-xl border border-gray-200"
                >
                  <summary className="flex cursor-pointer list-none flex-wrap items-center justify-between gap-4 bg-gray-50 p-5 hover:bg-blue-50">
                    <div className="flex items-center gap-4">
                      {student.profile_photo ? (
                        <img
                          src={student.profile_photo}
                          alt={student.full_name}
                          className="h-14 w-14 rounded-full border object-cover"
                        />
                      ) : (
                        <div className="flex h-14 w-14 items-center justify-center rounded-full bg-blue-100 text-xl font-bold text-blue-800">
                          {student.full_name?.charAt(0)?.toUpperCase() || "S"}
                        </div>
                      )}

                      <div>
                        <h3 className="font-bold text-gray-900">
                          {student.full_name}
                        </h3>
                        <p className="text-sm text-gray-600">
                          {student.email}
                        </p>
                        <p className="text-sm text-gray-600">
                          Mobile: {show(student.mobile)}
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-3">
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-bold ${
                          student.profile_completed
                            ? "bg-green-100 text-green-700"
                            : "bg-orange-100 text-orange-700"
                        }`}
                      >
                        {student.profile_completed
                          ? "Profile Completed"
                          : "Profile Pending"}
                      </span>

                      <span className="rounded-lg bg-blue-700 px-4 py-2 text-sm font-semibold text-white">
                        View Full Details ↓
                      </span>
                    </div>
                  </summary>

                  <div className="space-y-5 p-5 sm:p-6">
                    <Section title="01. Personal Information">
                      <Detail label="Student ID" value={student.id} />
                      <Detail label="Full Name" value={student.full_name} />
                      <Detail label="Email" value={student.email} />
                      <Detail label="Mobile" value={student.mobile} />
                      <Detail
                        label="Date of Birth"
                        value={student.date_of_birth}
                      />
                      <Detail label="Gender" value={student.gender} />
                      <Detail
                        label="Registration Date"
                        value={
                          student.created_at
                            ? new Date(student.created_at).toLocaleDateString("en-IN")
                            : null
                        }
                      />
                    </Section>

                    <Section title="02. Address Details">
                      <Detail label="Full Address" value={student.address} />
                      <Detail label="City" value={student.city} />
                      <Detail label="State" value={student.state} />
                      <Detail label="PIN Code" value={student.pincode} />
                    </Section>

                    <Section title="03. Education Details">
                      <Detail
                        label="Highest Qualification"
                        value={student.highest_qualification}
                      />
                      <Detail label="Degree / Course" value={student.degree} />
                      <Detail label="Stream" value={student.stream} />
                      <Detail
                        label="College"
                        value={student.college_name}
                      />
                      <Detail
                        label="University"
                        value={student.university_name}
                      />
                      <Detail
                        label="Passing Year"
                        value={student.passing_year}
                      />
                      <Detail
                        label="Percentage / CGPA"
                        value={student.percentage}
                      />
                    </Section>

                    <Section title="04. Work Experience">
                      <Detail
                        label="Experience Type"
                        value={student.experience_type}
                      />
                      <Detail
                        label="Company"
                        value={student.company_name}
                      />
                      <Detail label="Job Role" value={student.job_role} />
                      <Detail
                        label="Experience (Years)"
                        value={student.experience_years}
                      />
                      <div className="sm:col-span-2">
                        <Detail
                          label="Work Description"
                          value={student.work_description}
                        />
                      </div>
                    </Section>

                    <Section title="05. Job Preferences">
                      <Detail
                        label="Desired Job Role"
                        value={student.desired_job_role}
                      />
                      <Detail
                        label="Preferred Location"
                        value={student.preferred_location}
                      />
                      <Detail
                        label="Expected CTC"
                        value={student.expected_ctc}
                      />
                      <Detail
                        label="Actively Looking for Job"
                        value={
                          student.actively_looking === null
                            ? null
                            : student.actively_looking
                              ? "Yes"
                              : "No"
                        }
                      />
                      <div className="sm:col-span-2">
                        <Detail
                          label="Technical Skills"
                          value={student.skills}
                        />
                      </div>
                    </Section>
                  </div>
                </details>
              ))}
            </div>
          )}
        </div>
      </section>
    </main>
  );
}
