
"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

type Admin = {
  id: number;
  full_name: string;
  email: string;
  mobile: string | null;
  created_at: string;
};

export default function AdminSettingsPage() {
  const router = useRouter();

  const [admin, setAdmin] = useState<Admin | null>(null);
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [mobile, setMobile] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [changingPassword, setChangingPassword] = useState(false);
  const [passwordMessage, setPasswordMessage] = useState("");
  const [passwordError, setPasswordError] = useState("");

  useEffect(() => {
    async function loadSettings() {
      try {
        const response = await fetch("/api/admin/settings");
        const data = await response.json();

        if (response.status === 401) {
          router.replace("/admin/login");
          return;
        }

        if (!response.ok || !data.success) {
          setError(data.message || "Unable to load admin settings.");
          return;
        }

        setAdmin(data.admin);
        setFullName(data.admin.full_name || "");
        setEmail(data.admin.email || "");
        setMobile(data.admin.mobile || "");
      } catch {
        setError("Unable to connect to the server.");
      } finally {
        setLoading(false);
      }
    }

    loadSettings();
  }, [router]);

  async function handleSave(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setSaving(true);
    setMessage("");
    setError("");

    try {
      const response = await fetch("/api/admin/settings", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          full_name: fullName,
          email,
          mobile,
        }),
      });

      const data = await response.json();

      if (response.status === 401) {
        router.replace("/admin/login");
        return;
      }

      if (!response.ok || !data.success) {
        setError(data.message || "Unable to update profile.");
        return;
      }

      setAdmin(data.admin);
      setFullName(data.admin.full_name);
      setEmail(data.admin.email);
      setMobile(data.admin.mobile || "");
      setMessage("Admin profile updated successfully!");
      router.refresh();
    } catch {
      setError("Server connection failed. Please try again.");
    } finally {
      setSaving(false);
    }
  }

  async function handlePasswordChange(
    event: FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    setChangingPassword(true);
    setPasswordMessage("");
    setPasswordError("");

    try {
      const response = await fetch("/api/admin/settings/password", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          currentPassword,
          newPassword,
          confirmPassword,
        }),
      });

      const data = await response.json();

      if (response.status === 401) {
        router.replace("/admin/login");
        return;
      }

      if (!response.ok || !data.success) {
        setPasswordError(data.message || "Unable to change password.");
        return;
      }

      setPasswordMessage(data.message);
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
    } catch {
      setPasswordError("Server connection failed. Please try again.");
    } finally {
      setChangingPassword(false);
    }
  }

  const inputClass =
    "w-full rounded-xl border border-gray-300 bg-white px-4 py-3 text-sm text-gray-800 outline-none transition focus:border-blue-600 focus:ring-2 focus:ring-blue-100";

  const labelClass =
    "mb-2 block text-sm font-semibold text-gray-700";

  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-gray-100">
        <p className="font-semibold text-gray-600">
          Loading Admin Settings...
        </p>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-gray-100">
      <header className="bg-blue-950 px-6 py-7 text-white">
        <div className="mx-auto max-w-6xl">
          <p className="text-sm font-semibold tracking-widest text-blue-300">
            EXELIXI ADMIN PORTAL
          </p>
          <h1 className="mt-2 text-3xl font-bold">
            Admin Settings
          </h1>
          <p className="mt-2 text-blue-200">
            Manage your administrator account and preferences.
          </p>
        </div>
      </header>

      <section className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
        <Link
          href="/admin/dashboard"
          className="inline-flex rounded-lg bg-blue-700 px-5 py-3 font-semibold text-white transition hover:bg-blue-800"
        >
          ← Back to Dashboard
        </Link>

        {error && (
          <div className="mt-6 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            {error}
          </div>
        )}

        {message && (
          <div className="mt-6 rounded-xl border border-green-200 bg-green-50 p-4 text-sm text-green-700">
            {message}
          </div>
        )}

        <div className="mt-7 grid gap-6 lg:grid-cols-3">
          <aside className="space-y-3">
            <div className="rounded-2xl bg-white p-6 shadow-sm">
              <div className="flex h-16 w-16 items-center justify-center rounded-full bg-blue-100 text-2xl font-bold text-blue-800">
                {fullName.charAt(0).toUpperCase() || "A"}
              </div>

              <h2 className="mt-4 text-lg font-bold text-gray-900">
                {fullName}
              </h2>

              <p className="mt-1 break-all text-sm text-gray-500">
                {email}
              </p>

              <span className="mt-4 inline-block rounded-full bg-green-100 px-3 py-1 text-xs font-bold text-green-700">
                Administrator
              </span>
            </div>

            <div className="rounded-2xl bg-white p-5 shadow-sm">
              <h3 className="mb-4 font-bold text-gray-900">
                Settings Menu
              </h3>

              <nav className="space-y-3 text-sm">
                <a
                  href="#admin-profile"
                  className="block rounded-lg bg-blue-50 p-3 font-semibold text-blue-800 hover:bg-blue-100"
                >
                  👤 Admin Profile
                </a>

                <a
                  href="#change-password"
                  className="block rounded-lg bg-blue-50 p-3 font-semibold text-blue-800 hover:bg-blue-100"
                >
                  🔒 Change Password
                </a>

                <Link
                  href="/admin/settings/company"
                  className="block rounded-lg bg-gray-50 p-3 font-semibold text-gray-700 transition hover:bg-blue-50 hover:text-blue-800"
                >
                  🏢 Company Profile →
                </Link>

                <div className="rounded-lg bg-gray-50 p-3 text-gray-500">
                  🔔 Notifications — Coming soon
                </div>

                <div className="rounded-lg bg-gray-50 p-3 text-gray-500">
                  🛡️ Security — Coming soon
                </div>
              </nav>
            </div>
          </aside>

          <div className="space-y-6 lg:col-span-2">
            {/* Admin Profile */}
            <div
              id="admin-profile"
              className="scroll-mt-6 rounded-2xl bg-white p-6 shadow-sm sm:p-8"
            >
              <div className="mb-7 border-b border-gray-200 pb-5">
                <h2 className="text-2xl font-bold text-gray-900">
                  Admin Profile
                </h2>
                <p className="mt-2 text-sm text-gray-500">
                  Update your administrator personal and contact information.
                </p>
              </div>

              <form onSubmit={handleSave} className="space-y-5">
                <div>
                  <label className={labelClass} htmlFor="fullName">
                    Full Name
                  </label>
                  <input
                    id="fullName"
                    className={inputClass}
                    type="text"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    required
                  />
                </div>

                <div>
                  <label className={labelClass} htmlFor="email">
                    Email Address
                  </label>
                  <input
                    id="email"
                    className={inputClass}
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                  />
                </div>

                <div>
                  <label className={labelClass} htmlFor="mobile">
                    Mobile Number
                  </label>
                  <input
                    id="mobile"
                    className={inputClass}
                    type="tel"
                    value={mobile}
                    onChange={(e) => setMobile(e.target.value)}
                    placeholder="Enter mobile number"
                  />
                </div>

                <div className="rounded-xl bg-gray-50 p-4">
                  <p className="text-sm font-semibold text-gray-700">
                    Account Information
                  </p>
                  <p className="mt-2 text-sm text-gray-500">
                    Admin ID: {admin?.id}
                  </p>
                  <p className="mt-1 text-sm text-gray-500">
                    Account Created:{" "}
                    {admin?.created_at
                      ? new Date(admin.created_at).toLocaleDateString("en-IN")
                      : "Not available"}
                  </p>
                </div>

                <button
                  type="submit"
                  disabled={saving}
                  className="w-full rounded-xl bg-blue-700 px-6 py-4 font-bold text-white transition hover:bg-blue-800 disabled:opacity-60 sm:w-auto"
                >
                  {saving ? "Saving Changes..." : "Save Profile Changes"}
                </button>
              </form>
            </div>

            {/* Change Password */}
            <div
              id="change-password"
              className="scroll-mt-6 rounded-2xl bg-white p-6 shadow-sm sm:p-8"
            >
              <div className="mb-6 border-b border-gray-200 pb-5">
                <h2 className="text-2xl font-bold text-gray-900">
                  Change Password
                </h2>
                <p className="mt-2 text-sm text-gray-500">
                  Verify your current password before choosing a new one.
                </p>
              </div>

              {passwordError && (
                <div className="mb-5 rounded-xl bg-red-50 p-4 text-sm text-red-700">
                  {passwordError}
                </div>
              )}

              {passwordMessage && (
                <div className="mb-5 rounded-xl bg-green-50 p-4 text-sm text-green-700">
                  {passwordMessage}
                </div>
              )}

              <form onSubmit={handlePasswordChange} className="space-y-5">
                <div>
                  <label className={labelClass} htmlFor="currentPassword">
                    Current Password
                  </label>
                  <input
                    id="currentPassword"
                    className={inputClass}
                    type="password"
                    value={currentPassword}
                    onChange={(e) => setCurrentPassword(e.target.value)}
                    autoComplete="current-password"
                    required
                  />
                </div>

                <div>
                  <label className={labelClass} htmlFor="newPassword">
                    New Password
                  </label>
                  <input
                    id="newPassword"
                    className={inputClass}
                    type="password"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    minLength={8}
                    autoComplete="new-password"
                    placeholder="At least 8 characters"
                    required
                  />
                </div>

                <div>
                  <label className={labelClass} htmlFor="confirmPassword">
                    Confirm New Password
                  </label>
                  <input
                    id="confirmPassword"
                    className={inputClass}
                    type="password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    minLength={8}
                    autoComplete="new-password"
                    required
                  />
                </div>

                <button
                  type="submit"
                  disabled={changingPassword}
                  className="w-full rounded-xl bg-red-600 px-6 py-4 font-bold text-white transition hover:bg-red-700 disabled:opacity-60 sm:w-auto"
                >
                  {changingPassword
                    ? "Updating Password..."
                    : "Update Password"}
                </button>
              </form>
            </div>

            <div className="rounded-2xl border border-blue-100 bg-blue-50 p-6">
              <h3 className="font-bold text-blue-900">
                Account Security
              </h3>
              <p className="mt-2 text-sm text-blue-800">
                Your admin password is securely stored as a hash.
                Always keep your password private.
              </p>
            </div>
          </div>
        </div>

        <footer className="py-8 text-center text-xs text-gray-500">
          © {new Date().getFullYear()} EXELIXI. Developed by Dutikrushna Naik.
        </footer>
      </section>
    </main>
  );
}
