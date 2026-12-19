
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { jwtVerify } from "jose";
import Link from "next/link";
import pool from "@/lib/db";
import ProfilePhotoUpload from "./ProfilePhotoUpload";

export const dynamic = "force-dynamic";

export default async function ProfilePage() {
  const cookieStore = await cookies();
  const token = cookieStore.get("student_session")?.value;

  if (!token) redirect("/login");

  const secret = process.env.SESSION_SECRET;
  if (!secret) throw new Error("SESSION_SECRET is not configured.");

  let studentId: string | null = null;

  try {
    const secretKey = new TextEncoder().encode(secret);
    const { payload } = await jwtVerify(token, secretKey);

    if (
      payload.role === "student" &&
      typeof payload.sub === "string"
    ) {
      studentId = payload.sub;
    }
  } catch {
    // Invalid or expired session
  }

  if (!studentId) redirect("/login");

  const result = await pool.query(
    `SELECT full_name, email, mobile, created_at, profile_photo
     FROM students
     WHERE id = $1`,
    [studentId]
  );

  if (result.rows.length === 0) redirect("/login");

  const student = result.rows[0];

  const registrationDate = student.created_at
    ? new Date(student.created_at).toLocaleDateString("en-IN", {
        day: "numeric",
        month: "long",
        year: "numeric",
      })
    : "Not available";

  const details = [
    { label: "Full Name", value: student.full_name },
    { label: "Email Address", value: student.email },
    { label: "Mobile Number", value: student.mobile || "Not available" },
    { label: "Registration Date", value: registrationDate },
  ];

  return (
    <main className="min-h-screen bg-slate-100 px-5 py-10">
      <div className="mx-auto max-w-3xl">
        <Link
          href="/dashboard"
          className="font-semibold text-blue-700 hover:underline"
        >
          ← Back to Dashboard
        </Link>

        <div className="mt-6 overflow-hidden rounded-2xl bg-white shadow-lg">
          <div className="bg-gradient-to-r from-blue-950 to-indigo-800 px-8 py-10 text-white">

            <ProfilePhotoUpload
              initialPhoto={student.profile_photo || null}
              studentName={student.full_name}
            />

            <h1 className="mt-5 text-center text-3xl font-bold">
              {student.full_name}
            </h1>

            <p className="mt-2 text-center text-blue-100">
              Exelixi Student Profile
            </p>
          </div>

          <div className="p-8">
            <h2 className="mb-6 text-xl font-bold text-slate-900">
              Personal Information
            </h2>

            <div className="space-y-5">
              {details.map((item) => (
                <div
                  key={item.label}
                  className="border-b border-slate-100 pb-4"
                >
                  <p className="text-sm text-slate-500">
                    {item.label}
                  </p>

                  <p className="mt-1 break-words font-semibold text-slate-900">
                    {item.value}
                  </p>
                </div>
              ))}
            </div>

            <div className="mt-8 rounded-xl bg-blue-50 p-5">
              <p className="font-semibold text-blue-900">
                Welcome to Exelixi!
              </p>

              <p className="mt-2 text-sm text-blue-700">
                Your student profile is connected to your registered account.
              </p>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
