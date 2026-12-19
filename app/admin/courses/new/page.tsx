
"use client";

import { useState } from "react";
import Link from "next/link";

export default function NewCoursePage() {
  const [courseName, setCourseName] = useState("");
  const [description, setDescription] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    setMessage("");
    setLoading(true);

    try {
      const response = await fetch("/api/admin/courses", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          courseName,
          description,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        setMessage(data.message || "Unable to add course.");
        return;
      }

      setMessage("Course added successfully!");

      setCourseName("");
      setDescription("");

    } catch (error) {
      console.error("Add course error:", error);
      setMessage("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen bg-gray-100 p-6">
      <div className="mx-auto max-w-2xl rounded-2xl bg-white p-8 shadow-lg">

        <Link
          href="/admin/dashboard"
          className="mb-6 inline-block font-semibold text-blue-700"
        >
          ← Back to Admin Dashboard
        </Link>

        <h1 className="mb-2 text-3xl font-bold text-gray-900">
          Add New Course
        </h1>

        <p className="mb-6 text-gray-600">
          Add a new course to the Exelixi platform.
        </p>

        <form onSubmit={handleSubmit} className="space-y-5">

          <div>
            <label className="mb-2 block font-semibold text-gray-800">
              Course Name
            </label>

            <input
              type="text"
              value={courseName}
              onChange={(e) => setCourseName(e.target.value)}
              placeholder="Example: DevOps Engineering"
              required
              maxLength={150}
              className="w-full rounded-lg border border-gray-300 p-3 text-gray-900 outline-none focus:border-blue-600"
            />
          </div>

          <div>
            <label className="mb-2 block font-semibold text-gray-800">
              Course Description
            </label>

            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Enter course details..."
              rows={5}
              className="w-full rounded-lg border border-gray-300 p-3 text-gray-900 outline-none focus:border-blue-600"
            />
          </div>

          {message && (
            <p className="rounded-lg bg-blue-50 p-3 text-sm text-blue-700">
              {message}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-lg bg-blue-700 p-3 font-semibold text-white hover:bg-blue-800 disabled:opacity-50"
          >
            {loading ? "Saving Course..." : "Add Course"}
          </button>

        </form>
      </div>
    </main>
  );
}
