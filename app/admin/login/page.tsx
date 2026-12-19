
"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";

type LoginRole = "super_admin" | "staff_admin";

export default function AdminLoginPage() {
  const router = useRouter();

  const [role, setRole] = useState<LoginRole>("super_admin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  async function handleLogin(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const loginApi =
        role === "super_admin"
          ? "/api/admin/login"
          : "/api/staff/login";

      const response = await fetch(loginApi, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email: email.trim(),
          password,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.message || "Login failed. Please try again.");
        return;
      }

      if (role === "super_admin") {
        router.replace("/admin/dashboard");
      } else {
        router.replace("/staff/dashboard");
      }

      router.refresh();
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  function changeRole(newRole: LoginRole) {
    setRole(newRole);
    setError("");
    setPassword("");
    setShowPassword(false);
  }

  return (
    <main
      className="relative flex min-h-screen items-center justify-center bg-cover bg-center bg-fixed px-4 py-10"
      style={{
        backgroundImage: "url('/exelixi-background.png')",
      }}
    >
      <div className="absolute inset-0 bg-slate-950/40" />

      <div className="relative z-10 w-full max-w-md overflow-hidden rounded-3xl border border-white/50 bg-white/95 p-6 shadow-2xl backdrop-blur-xl sm:p-9">

        {/* Logo and Heading */}
        <div className="mb-7 text-center">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-green-500 to-emerald-700 text-3xl font-black text-white shadow-lg">
            E
          </div>

          <h1 className="text-3xl font-extrabold tracking-tight text-slate-900">
            EXELIXI
          </h1>

          <p className="mt-2 text-sm font-medium text-slate-600">
            Welcome to Exelixi Admin Portal
          </p>

          <p className="mt-2 text-xs font-bold tracking-widest text-green-700">
            LEARN • TRAIN • GROW
          </p>
        </div>

        {/* Login Role Selection */}
        <div className="mb-6">
          <p className="mb-3 text-center text-sm font-bold text-slate-700">
            Select Your Login Type
          </p>

          <div className="grid grid-cols-2 gap-3">

            <button
              type="button"
              onClick={() => changeRole("super_admin")}
              className={`rounded-2xl border-2 p-4 text-center transition ${
                role === "super_admin"
                  ? "border-green-600 bg-green-50 shadow-md"
                  : "border-slate-200 bg-white hover:border-green-300"
              }`}
            >
              <div className="mb-2 text-2xl">🛡️</div>

              <p className="text-sm font-extrabold text-slate-900">
                Super Admin
              </p>

              <p className="mt-1 text-xs text-slate-500">
                Full Access
              </p>

              {role === "super_admin" && (
                <p className="mt-2 text-xs font-bold text-green-700">
                  ✓ Selected
                </p>
              )}
            </button>

            <button
              type="button"
              onClick={() => changeRole("staff_admin")}
              className={`rounded-2xl border-2 p-4 text-center transition ${
                role === "staff_admin"
                  ? "border-blue-600 bg-blue-50 shadow-md"
                  : "border-slate-200 bg-white hover:border-blue-300"
              }`}
            >
              <div className="mb-2 text-2xl">👥</div>

              <p className="text-sm font-extrabold text-slate-900">
                Staff Admin
              </p>

              <p className="mt-1 text-xs text-slate-500">
                Staff Access
              </p>

              {role === "staff_admin" && (
                <p className="mt-2 text-xs font-bold text-blue-700">
                  ✓ Selected
                </p>
              )}
            </button>

          </div>
        </div>

        {/* Login Form */}
        <form onSubmit={handleLogin} className="space-y-5">

          <div>
            <label className="mb-2 block text-sm font-semibold text-slate-700">
              {role === "super_admin"
                ? "Super Admin Email"
                : "Staff Admin Email"}
            </label>

            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter your email"
              autoComplete="username"
              className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-slate-900 outline-none transition focus:border-green-600 focus:ring-4 focus:ring-green-100"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-semibold text-slate-700">
              Password
            </label>

            <div className="relative">
              <input
                type={showPassword ? "text" : "password"}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                autoComplete="current-password"
                className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 pr-20 text-slate-900 outline-none transition focus:border-green-600 focus:ring-4 focus:ring-green-100"
              />

              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-sm font-semibold text-green-700 hover:text-green-900"
              >
                {showPassword ? "Hide" : "Show"}
              </button>
            </div>
          </div>

          {error && (
            <p className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-600">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className={`w-full rounded-xl py-3.5 font-bold text-white shadow-lg transition disabled:cursor-not-allowed disabled:opacity-60 ${
              role === "super_admin"
                ? "bg-gradient-to-r from-green-600 to-emerald-700 hover:from-green-700 hover:to-emerald-800"
                : "bg-gradient-to-r from-blue-600 to-indigo-700 hover:from-blue-700 hover:to-indigo-800"
            }`}
          >
            {loading
              ? "Logging in..."
              : role === "super_admin"
                ? "Login as Super Admin"
                : "Login as Staff Admin"}
          </button>

        </form>

        {/* Footer */}
        <div className="mt-7 border-t border-slate-200 pt-5 text-center">

          <p className="text-sm font-bold text-slate-700">
            EXELIXI
          </p>

          <p className="mt-1 text-xs text-slate-500">
            Your Career, Our Mission
          </p>

          <p className="mt-4 text-xs text-slate-500">
            Developed by{" "}
            <span className="font-semibold text-green-700">
              Dutikrushna Naik
            </span>
          </p>

          <button
            type="button"
            onClick={() => router.push("/")}
            className="mt-6 w-full rounded-xl border-2 border-green-700 py-3 font-bold text-green-800 transition hover:bg-green-700 hover:text-white"
          >
            ← MAIN DASHBOARD
          </button>

        </div>
      </div>
    </main>
  );
}
