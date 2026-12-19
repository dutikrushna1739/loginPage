
"use client";

export default function DeleteCourseButton({
  courseId,
}: {
  courseId: number;
}) {
  return (
    <form
      action="/api/admin/courses/delete"
      method="POST"
      onSubmit={(event) => {
        const confirmed = window.confirm(
          "Are you sure you want to delete this course? This action cannot be undone."
        );

        if (!confirmed) {
          event.preventDefault();
        }
      }}
    >
      <input
        type="hidden"
        name="courseId"
        value={courseId}
      />

      <button
        type="submit"
        className="rounded-lg bg-red-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-red-700"
      >
        Delete Course
      </button>
    </form>
  );
}
