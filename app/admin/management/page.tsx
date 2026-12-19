
"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";

type Admin = {
  id: number;
  full_name: string;
  email: string;
  mobile: string | null;
  role: string;
  created_at: string;
};

type Student = {
  id: number;
  full_name: string;
  email: string;
  mobile: string | null;
};

export default function AdminManagementPage() {
  const [admins, setAdmins] = useState<Admin[]>([]);
  const [students, setStudents] = useState<Student[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [mobile, setMobile] = useState("");
  const [password, setPassword] = useState("");
  const [selectedStudent, setSelectedStudent] = useState("");

  async function loadData() {
    try {
      setLoading(true);
      const response = await fetch("/api/admin/management");
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to load accounts.");
      }

      setAdmins(data.admins || []);
      setStudents(data.students || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadData();
  }, []);

  async function submitAction(payload: Record<string, unknown>) {
    setSaving(true);
    setMessage("");
    setError("");

    try {
      const response = await fetch("/api/admin/management", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Action failed.");
      }

      setMessage(data.message || "Successfully completed.");
      await loadData();
      return true;
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
      return false;
    } finally {
      setSaving(false);
    }
  }

  async function createAdmin(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const success = await submitAction({
      action: "create",
      fullName,
      email,
      mobile,
      password,
    });

    if (success) {
      setFullName("");
      setEmail("");
      setMobile("");
      setPassword("");
    }
  }

  async function promoteStudent() {
    if (!selectedStudent) {
      setError("Please select a student.");
      return;
    }

    const confirmed = window.confirm(
      "Give this student Admin access?"
    );

    if (!confirmed) return;

    const success = await submitAction({
      action: "promote",
      studentId: Number(selectedStudent),
    });

    if (success) setSelectedStudent("");
  }

  async function revokeAdmin(admin: Admin) {
    if (admin.role === "super_admin") return;

    const confirmed = window.confirm(
      `Remove Admin access from ${admin.full_name}?`
    );

    if (!confirmed) return;

    await submitAction({
      action: "revoke",
      adminId: admin.id,
    });
  }

  if (loading) {
    return (
      <main className="min-h-screen bg-slate-950 text-white p-8">
        Loading Admin Management...
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-slate-950 text-white p-4 md:p-8">
      <div className="max-w-7xl mx-auto space-y-8">

        <div className="flex flex-wrap justify-between items-center gap-4">
          <div>
            <p className="text-blue-400 font-semibold text-sm">
              EXELIXI SUPER ADMIN
            </p>
            <h1 className="text-3xl font-bold mt-2">
              Admin Management
            </h1>
            <p className="text-slate-400 mt-2">
              Create Admin accounts and manage existing permissions.
            </p>
          </div>

          <Link
            href="/admin/dashboard"
            className="bg-slate-800 hover:bg-slate-700 px-5 py-3 rounded-xl"
          >
            ← Back to Dashboard
          </Link>
        </div>

        {message && (
          <div className="bg-green-900/40 border border-green-700 text-green-300 p-4 rounded-xl">
            {message}
          </div>
        )}

        {error && (
          <div className="bg-red-900/40 border border-red-700 text-red-300 p-4 rounded-xl">
            {error}
          </div>
        )}

        <div className="grid lg:grid-cols-2 gap-6">

          <section className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
            <h2 className="text-xl font-bold mb-2">
              Create New Admin
            </h2>
            <p className="text-slate-400 text-sm mb-6">
              Create a separate Admin login account.
            </p>

            <form onSubmit={createAdmin} className="space-y-4">
              <input
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Full Name"
                className="w-full bg-slate-800 border border-slate-700 rounded-xl p-3"
              />

              <input
                required
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Email Address"
                className="w-full bg-slate-800 border border-slate-700 rounded-xl p-3"
              />

              <input
                value={mobile}
                onChange={(e) => setMobile(e.target.value)}
                placeholder="Mobile Number"
                className="w-full bg-slate-800 border border-slate-700 rounded-xl p-3"
              />

              <input
                required
                type="password"
                minLength={8}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Temporary Password (minimum 8 characters)"
                className="w-full bg-slate-800 border border-slate-700 rounded-xl p-3"
              />

              <button
                disabled={saving}
                className="w-full bg-blue-600 hover:bg-blue-700 disabled:opacity-50 rounded-xl p-3 font-semibold"
              >
                {saving ? "Please wait..." : "+ Create Admin Account"}
              </button>
            </form>
          </section>

          <section className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
            <h2 className="text-xl font-bold mb-2">
              Promote Existing Student
            </h2>
            <p className="text-slate-400 text-sm mb-6">
              Give an existing student account Admin access.
            </p>

            <select
              value={selectedStudent}
              onChange={(e) => setSelectedStudent(e.target.value)}
              className="w-full bg-slate-800 border border-slate-700 rounded-xl p-3 mb-4"
            >
              <option value="">Select Student</option>
              {students.map((student) => (
                <option key={student.id} value={student.id}>
                  {student.full_name} — {student.email}
                </option>
              ))}
            </select>

            <button
              type="button"
              disabled={saving || !selectedStudent}
              onClick={promoteStudent}
              className="w-full bg-purple-600 hover:bg-purple-700 disabled:opacity-50 rounded-xl p-3 font-semibold"
            >
              Promote to Admin
            </button>

            <p className="text-xs text-slate-500 mt-4">
              The student's existing password will also work for Admin Login.
              Their student account will remain available.
            </p>
          </section>
        </div>

        <section className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
          <div className="flex justify-between items-center gap-3 mb-6">
            <div>
              <h2 className="text-xl font-bold">All Admin Accounts</h2>
              <p className="text-slate-400 text-sm mt-1">
                Total Admins: {admins.length}
              </p>
            </div>

            <button
              onClick={loadData}
              className="bg-slate-800 hover:bg-slate-700 px-4 py-2 rounded-lg"
            >
              Refresh
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left min-w-[650px]">
              <thead>
                <tr className="text-slate-400 border-b border-slate-700 text-sm">
                  <th className="p-3">Name</th>
                  <th className="p-3">Email</th>
                  <th className="p-3">Mobile</th>
                  <th className="p-3">Role</th>
                  <th className="p-3">Action</th>
                </tr>
              </thead>

              <tbody>
                {admins.map((admin) => (
                  <tr key={admin.id} className="border-b border-slate-800">
                    <td className="p-3 font-medium">
                      {admin.full_name}
                    </td>
                    <td className="p-3 text-slate-300">
                      {admin.email}
                    </td>
                    <td className="p-3 text-slate-300">
                      {admin.mobile || "—"}
                    </td>
                    <td className="p-3">
                      <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                        admin.role === "super_admin"
                          ? "bg-purple-900 text-purple-300"
                          : "bg-blue-900 text-blue-300"
                      }`}>
                        {admin.role === "super_admin" ? "SUPER ADMIN" : "ADMIN"}
                      </span>
                    </td>
                    <td className="p-3">
                      {admin.role === "super_admin" ? (
                        <span className="text-purple-300 text-sm">
                          Protected
                        </span>
                      ) : (
                        <button
                          disabled={saving}
                          onClick={() => revokeAdmin(admin)}
                          className="text-red-400 hover:text-red-300 text-sm font-semibold"
                        >
                          Remove Access
                        </button>
                      )}
                    </td>
                  </tr>
                ))}

                {admins.length === 0 && (
                  <tr>
                    <td colSpan={5} className="p-6 text-center text-slate-400">
                      No Admin accounts found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>

        <p className="text-center text-slate-500 text-sm">
          Exelixi Admin Management · Protected Super Admin Area
        </p>

      </div>
    </main>
  );
}
