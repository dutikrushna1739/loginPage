
"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";

export default function LoginPage() {
  const router = useRouter();

  const [isRegister, setIsRegister] = useState(false);
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [mobile, setMobile] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleLogin(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setMessage("");
    setLoading(true);

    try {
      const response = await fetch("/api/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      const data = await response.json();

      if (!response.ok) {
        setMessage(data.message || "Invalid email or password.");
        return;
      }

      router.replace("/dashboard");
      router.refresh();
    } catch {
      setMessage("Unable to connect. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  async function handleRegister(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setMessage("");

    if (password.length < 8) {
      setMessage("Password must be at least 8 characters.");
      return;
    }

    setLoading(true);

    try {
      const response = await fetch("/api/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName,
          email,
          mobile,
          password,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        setMessage(data.message || "Registration failed. Please try again.");
        return;
      }

      setMessage("Registration successful! Redirecting to your career profile...");

      router.replace("/complete-profile");
      router.refresh();
    } catch {
      setMessage("Unable to connect. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  function switchMode() {
    setIsRegister(!isRegister);
    setMessage("");
    setPassword("");
  }

  return (
    <main
      className="min-h-screen flex items-center justify-center p-4 md:p-8 bg-cover bg-center bg-fixed"
      style={{
        backgroundImage: "url('/exelixi-background.png')",
      }}
    >
      <div className="fixed inset-0 bg-slate-950/25" />

      <div className="relative z-10 w-full max-w-6xl min-h-[650px] grid md:grid-cols-2 bg-white/90 backdrop-blur-xl rounded-3xl overflow-hidden shadow-2xl border border-white/60">

        {/* Welcome Panel */}
        <section
          className={`hidden md:flex flex-col justify-center p-10 lg:p-14 text-white bg-gradient-to-br from-blue-900/95 to-indigo-950/95 ${
            isRegister ? "md:order-2" : "md:order-1"
          }`}
        >
          <h1 className="text-4xl font-extrabold tracking-wide">
            EXELIXI
          </h1>

          <p className="text-blue-200 tracking-[0.3em] mt-2 text-sm">
            LEARN • TRAIN • GROW
          </p>

          <div className="w-20 h-1 bg-green-400 rounded-full mt-8 mb-8" />

          <h2 className="text-4xl font-bold leading-tight">
            {isRegister
              ? "Welcome Back!"
              : "Your Career, Our Mission"}
          </h2>

          <p className="mt-6 text-blue-100 text-lg leading-8">
            {isRegister
              ? "Already have an Exelixi account? Login and continue your learning journey."
              : "Build industry-ready skills with expert courses, live classes and hands-on training."}
          </p>

          <div className="mt-10 space-y-5 text-blue-50">
            <p>✓ Expert Courses</p>
            <p>✓ Live Training Classes</p>
            <p>✓ Hands-on Practical Learning</p>
            <p>✓ Career and Placement Support</p>
          </div>

          <button
            type="button"
            onClick={switchMode}
            className="mt-12 border-2 border-white rounded-full py-3 px-8 w-fit font-bold hover:bg-white hover:text-blue-900 transition"
          >
            {isRegister ? "LOGIN" : "REGISTER"}
          </button>

          <p className="mt-12 text-sm text-blue-200">
            Developed by Dutikrushna Naik
          </p>
        </section>

        {/* Login and Register Form */}
        <section
          className={`p-7 sm:p-10 md:p-12 lg:p-14 flex flex-col justify-center ${
            isRegister ? "md:order-1" : "md:order-2"
          }`}
        >
          <div className="max-w-md w-full mx-auto">

            <div className="md:hidden text-center mb-8">
              <h1 className="text-3xl font-extrabold text-green-800">
                EXELIXI
              </h1>

              <p className="text-xs tracking-[0.3em] text-blue-800 mt-1">
                LEARN • TRAIN • GROW
              </p>
            </div>

            <p className="text-sm font-bold uppercase tracking-widest text-green-700">
              Exelixi Student Portal
            </p>

            <h2 className="text-3xl md:text-4xl font-extrabold text-slate-900 mt-3">
              {isRegister ? "Create Account" : "Welcome Back"}
            </h2>

            <p className="text-slate-600 mt-3 mb-8">
              {isRegister
                ? "Register to begin your learning journey."
                : "Login to access your student dashboard."}
            </p>

            {message && (
              <div className="mb-5 rounded-xl bg-blue-50 border border-blue-200 p-3 text-sm text-blue-800">
                {message}
              </div>
            )}

            <form
              onSubmit={isRegister ? handleRegister : handleLogin}
              className="space-y-5"
            >
              {isRegister && (
                <>
                  <div>
                    <label className="block text-sm font-semibold text-slate-700 mb-2">
                      Full Name
                    </label>

                    <input
                      type="text"
                      required
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="Enter your full name"
                      className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 outline-none focus:border-green-600 focus:ring-2 focus:ring-green-100"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-slate-700 mb-2">
                      Mobile Number
                    </label>

                    <input
                      type="tel"
                      required
                      value={mobile}
                      onChange={(e) => setMobile(e.target.value)}
                      placeholder="Enter mobile number"
                      className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 outline-none focus:border-green-600 focus:ring-2 focus:ring-green-100"
                    />
                  </div>
                </>
              )}

              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">
                  Email Address
                </label>

                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter your email"
                  className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 outline-none focus:border-green-600 focus:ring-2 focus:ring-green-100"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">
                  Password
                </label>

                <div className="relative">
                  <input
                    type={showPassword ? "text" : "password"}
                    required
                    minLength={isRegister ? 8 : undefined}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter your password"
                    className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 pr-20 outline-none focus:border-green-600 focus:ring-2 focus:ring-green-100"
                  />

                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-sm font-bold text-green-700"
                  >
                    {showPassword ? "Hide" : "Show"}
                  </button>
                </div>

                {isRegister && (
                  <p className="text-xs text-slate-500 mt-2">
                    Password must contain at least 8 characters.
                  </p>
                )}
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full rounded-xl bg-gradient-to-r from-green-700 to-blue-800 py-4 text-white font-bold shadow-lg hover:from-green-800 hover:to-blue-900 transition disabled:opacity-60"
              >
                {loading
                  ? "PLEASE WAIT..."
                  : isRegister
                  ? "CREATE ACCOUNT"
                  : "LOGIN TO EXELIXI"}
              </button>
            </form>

            <p className="text-center text-sm text-slate-600 mt-8">
              {isRegister
                ? "Already have an account?"
                : "New to Exelixi?"}{" "}
              <button
                type="button"
                onClick={switchMode}
                className="font-bold text-green-700 hover:underline"
              >
                {isRegister ? "Login here" : "Register here"}
              </button>
            </p>

            {/* Main Dashboard Button */}
            <div className="mt-8 space-y-4">
              <p className="text-center text-xs text-slate-500">
                © {new Date().getFullYear()} Exelixi. All rights reserved.
              </p>

              <button
                type="button"
                onClick={() => router.push("/")}
                className="w-full rounded-xl border-2 border-green-700 py-3 font-bold text-green-800 transition hover:bg-green-700 hover:text-white"
              >
                ← MAIN DASHBOARD
              </button>
            </div>

            <p className="text-center text-xs text-slate-500 mt-2 md:hidden">
              Developed by Dutikrushna Naik
            </p>
          </div>
        </section>
      </div>
    </main>
  );
}
