
"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";

export default function ProfilePhotoUpload({
  initialPhoto,
  studentName,
}: {
  initialPhoto: string | null;
  studentName: string;
}) {
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [photo, setPhoto] = useState(initialPhoto);
  const [preview, setPreview] = useState<string | null>(null);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleUpload(
    event: React.ChangeEvent<HTMLInputElement>
  ) {
    const file = event.target.files?.[0];

    if (!file) return;

    setMessage("");

    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      setMessage("Please select a JPG, PNG or WEBP image.");
      event.target.value = "";
      return;
    }

    if (file.size > 2 * 1024 * 1024) {
      setMessage("Photo must be smaller than 2 MB.");
      event.target.value = "";
      return;
    }

    const previewUrl = URL.createObjectURL(file);
    setPreview(previewUrl);
    setLoading(true);

    try {
      const formData = new FormData();
      formData.append("photo", file);

      const response = await fetch("/api/profile/photo", {
        method: "POST",
        body: formData,
      });

      const responseText = await response.text();

      let data: {
        success?: boolean;
        message?: string;
        photo?: string;
      };

      try {
        data = JSON.parse(responseText);
      } catch {
        console.error("Non-JSON server response:", responseText);
        throw new Error(
          `Server returned an unexpected response (${response.status}). Check the terminal.`
        );
      }

      if (!response.ok) {
        throw new Error(data.message || "Photo upload failed.");
      }

      if (!data.photo) {
        throw new Error("Server did not return the uploaded photo.");
      }

      setPhoto(data.photo);
      setPreview(null);
      setMessage("Profile photo updated successfully!");

      router.refresh();
    } catch (error) {
      console.error("Photo upload error:", error);
      setPreview(null);
      setMessage(
        error instanceof Error
          ? error.message
          : "Something went wrong. Please try again."
      );
    } finally {
      setLoading(false);
      event.target.value = "";
      URL.revokeObjectURL(previewUrl);
    }
  }

  return (
    <div className="flex flex-col items-center">
      <div className="relative">
        {preview || photo ? (
          <img
            src={preview || photo || ""}
            alt="Student Profile"
            className="h-32 w-32 rounded-full border-4 border-white object-cover shadow-lg"
          />
        ) : (
          <div className="flex h-32 w-32 items-center justify-center rounded-full border-4 border-white bg-white text-5xl font-bold text-blue-900 shadow-lg">
            {studentName?.charAt(0)?.toUpperCase() || "S"}
          </div>
        )}

        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          disabled={loading}
          className="absolute bottom-0 right-0 rounded-full bg-green-500 px-3 py-2 text-sm font-bold text-white shadow-lg hover:bg-green-600 disabled:opacity-50"
          title="Change profile photo"
        >
          ✎
        </button>
      </div>

      <input
        ref={fileInputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        onChange={handleUpload}
        className="hidden"
      />

      <button
        type="button"
        onClick={() => fileInputRef.current?.click()}
        disabled={loading}
        className="mt-4 rounded-lg bg-white px-5 py-2 font-semibold text-blue-800 shadow transition hover:bg-blue-50 disabled:opacity-50"
      >
        {loading ? "Uploading Photo..." : "Upload Profile Photo"}
      </button>

      <p className="mt-2 text-xs text-blue-100">
        JPG, PNG or WEBP · Maximum 2 MB
      </p>

      {message && (
        <p className="mt-3 max-w-sm rounded-lg bg-white px-3 py-2 text-sm font-semibold text-blue-800">
          {message}
        </p>
      )}
    </div>
  );
}
