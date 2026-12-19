
"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";

export default function EditCoursePage() {
  const params = useParams();
  const router = useRouter();

  const courseId = params.courseId as string;

  const [courseName, setCourseName] = useState("");
  const [description, setDescription] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    async function loadCourse() {
      try {
        const response = await fetch(
          `/api/admin/courses?id=${courseId}`
        );

        const data = await response.json();

        if (!response.ok) {
          setMessage(data.message || "Unable to load course.");
          return;
        }

        setCourseName(data.course.course_name || "");
        setDescription(data.course.description || "");
      } catch (error) {
        console.error("Load course error:", error);
        setMessage("Unable to load course details.");
      } finally {
        setLoading(false);
      }
    }

    if (courseId) {
      loadCourse();
    }
  }, [courseId]);

  async function handleSubmit(
    e: React.FormEvent<HTMLFormElement>
  ) {
    e.preventDefault();

    setMessage("");
    setSaving(true);

    try {
      const response = await fetch("/api/admin/courses", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          id: Number(courseId),
          courseName,
          description,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        setMessage(data.message || "Unable to update course.");
        return;
      }

      setMessage("Course updated successfully!");

      setTimeout(() => {
        router.push("/admin/courses");
        router.refresh();
      }, 1000);
    } catch (error) {
      console.error("Update course error:", error);
      setMessage("Something went wrong. Please try again.");
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-gray-100">
        <p className="text-lg font-semibold text-blue-800">
          Loading course details...
        </p>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-gray-100 p-6">
      <div className="mx-auto max-w-2xl rounded-2xl bg-white p-8 shadow-lg">

        <Link
          href="/admin/courses"
          className="mb-6 inline-block font-semibold text-blue-700"
        >
          ← Back to Courses
        </Link>

        <h1 className="mb-2 text-3xl font-bold text-gray-900">
          Edit Course
        </h1>

        <p className="mb-6 text-gray-600">
          Update course details on the Exelixi platform.
        </p>

        {message && (
          <p className="mb-5 rounded-lg bg-blue-50 p-3 text-sm text-blue-700">
            {message}
          </p>
        )}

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

          <button
            type="submit"
            disabled={saving || !courseName.trim()}
            className="w-full rounded-lg bg-blue-700 p-3 font-semibold text-white hover:bg-blue-800 disabled:opacity-50"
          >
            {saving ? "Updating Course..." : "Update Course"}
          </button>

        </form>
      </div>
    </main>
  );
}
