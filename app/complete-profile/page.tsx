
"use client";

import { useEffect, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";

type Profile = {
  date_of_birth: string;
  gender: string;
  address: string;
  city: string;
  state: string;
  pincode: string;
  highest_qualification: string;
  degree: string;
  stream: string;
  college_name: string;
  university_name: string;
  passing_year: string;
  percentage: string;
  experience_type: string;
  company_name: string;
  job_role: string;
  experience_years: string;
  work_description: string;
  desired_job_role: string;
  preferred_location: string;
  expected_ctc: string;
  skills: string;
};

const emptyProfile: Profile = {
  date_of_birth: "",
  gender: "",
  address: "",
  city: "",
  state: "",
  pincode: "",
  highest_qualification: "",
  degree: "",
  stream: "",
  college_name: "",
  university_name: "",
  passing_year: "",
  percentage: "",
  experience_type: "Fresher",
  company_name: "",
  job_role: "",
  experience_years: "",
  work_description: "",
  desired_job_role: "",
  preferred_location: "",
  expected_ctc: "",
  skills: "",
};

export default function CompleteProfilePage() {
  const router = useRouter();

  const [profile, setProfile] = useState<Profile>(emptyProfile);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadProfile() {
      try {
        const response = await fetch("/api/student/career-profile");
        const data = await response.json();

        if (response.status === 401) {
          router.replace("/login");
          return;
        }

        if (!response.ok || !data.success) {
          setError(data.message || "Unable to load your profile.");
          return;
        }

        if (data.profile) {
          const saved = data.profile;

          setProfile({
            date_of_birth: saved.date_of_birth
              ? String(saved.date_of_birth).slice(0, 10)
              : "",
            gender: saved.gender || "",
            address: saved.address || "",
            city: saved.city || "",
            state: saved.state || "",
            pincode: saved.pincode || "",
            highest_qualification: saved.highest_qualification || "",
            degree: saved.degree || "",
            stream: saved.stream || "",
            college_name: saved.college_name || "",
            university_name: saved.university_name || "",
            passing_year: saved.passing_year?.toString() || "",
            percentage: saved.percentage?.toString() || "",
            experience_type: saved.experience_type || "Fresher",
            company_name: saved.company_name || "",
            job_role: saved.job_role || "",
            experience_years: saved.experience_years?.toString() || "",
            work_description: saved.work_description || "",
            desired_job_role: saved.desired_job_role || "",
            preferred_location: saved.preferred_location || "",
            expected_ctc: saved.expected_ctc || "",
            skills: saved.skills || "",
          });
        }
      } catch {
        setError("Unable to connect to the server. Please refresh.");
      } finally {
        setLoading(false);
      }
    }

    loadProfile();
  }, [router]);

  function updateField(name: keyof Profile, value: string) {
    setProfile((previous) => ({
      ...previous,
      [name]: value,
    }));
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setSaving(true);
    setError("");
    setMessage("");

    try {
      const response = await fetch("/api/student/career-profile", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          ...profile,
          profile_completed: true,
          actively_looking: true,
        }),
      });

      const data = await response.json();

      if (response.status === 401) {
        router.replace("/login");
        return;
      }

      if (!response.ok || !data.success) {
        setError(data.message || "Unable to save your profile.");
        return;
      }

      setMessage("Career profile saved successfully!");

      setTimeout(() => {
        router.replace("/dashboard");
        router.refresh();
      }, 1200);
    } catch {
      setError("Server connection failed. Please try again.");
    } finally {
      setSaving(false);
    }
  }

  const inputClass =
    "w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm text-slate-800 outline-none transition focus:border-blue-600 focus:ring-2 focus:ring-blue-100";

  const labelClass =
    "mb-2 block text-sm font-semibold text-slate-700";

  function input(
    name: keyof Profile,
    label: string,
    placeholder = "",
    type = "text"
  ) {
    return (
      <div>
        <label className={labelClass} htmlFor={name}>
          {label}
        </label>
        <input
          id={name}
          type={type}
          className={inputClass}
          placeholder={placeholder}
          value={profile[name]}
          onChange={(e) => updateField(name, e.target.value)}
        />
      </div>
    );
  }

  function select(
    name: keyof Profile,
    label: string,
    options: string[]
  ) {
    return (
      <div>
        <label className={labelClass} htmlFor={name}>
          {label}
        </label>
        <select
          id={name}
          className={inputClass}
          value={profile[name]}
          onChange={(e) => updateField(name, e.target.value)}
        >
          <option value="">Select {label}</option>
          {options.map((option) => (
            <option key={option} value={option}>
              {option}
            </option>
          ))}
        </select>
      </div>
    );
  }

  function textarea(
    name: keyof Profile,
    label: string,
    placeholder: string
  ) {
    return (
      <div className="md:col-span-2">
        <label className={labelClass} htmlFor={name}>
          {label}
        </label>
        <textarea
          id={name}
          rows={3}
          className={inputClass}
          placeholder={placeholder}
          value={profile[name]}
          onChange={(e) => updateField(name, e.target.value)}
        />
      </div>
    );
  }

  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-slate-950 text-white">
        Loading your career profile...
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-slate-100 px-4 py-8 sm:px-6">
      <div className="mx-auto max-w-5xl">

        <header className="mb-8 rounded-3xl bg-gradient-to-r from-slate-950 via-blue-950 to-blue-800 p-7 text-white shadow-xl sm:p-10">
          <p className="mb-2 text-sm font-semibold tracking-widest text-blue-200">
            EXELIXI • STUDENT PORTAL
          </p>

          <h1 className="text-3xl font-bold sm:text-4xl">
            Complete Your Career Profile
          </h1>

          <p className="mt-3 max-w-2xl text-sm leading-6 text-blue-100 sm:text-base">
            Add your education, experience and job preferences.
            Help us understand your career goals and connect you
            with suitable opportunities.
          </p>
        </header>

        {error && (
          <div className="mb-5 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            {error}
          </div>
        )}

        {message && (
          <div className="mb-5 rounded-xl border border-green-200 bg-green-50 p-4 text-sm text-green-700">
            {message}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">

          {/* Personal Information */}
          <section className="rounded-2xl bg-white p-6 shadow-sm sm:p-8">
            <h2 className="mb-6 text-xl font-bold text-slate-900">
              01. Personal Information
            </h2>

            <div className="grid gap-5 md:grid-cols-2">
              {input("date_of_birth", "Date of Birth", "", "date")}

              {select("gender", "Gender", [
                "Male",
                "Female",
                "Other",
                "Prefer not to say",
              ])}

              {textarea(
                "address",
                "Full Address",
                "Enter your complete address"
              )}

              {input("city", "City", "Enter your city")}
              {input("state", "State", "Enter your state")}
              {input("pincode", "PIN Code", "Enter PIN code")}
            </div>
          </section>

          {/* Education */}
          <section className="rounded-2xl bg-white p-6 shadow-sm sm:p-8">
            <h2 className="mb-6 text-xl font-bold text-slate-900">
              02. Education Details
            </h2>

            <div className="grid gap-5 md:grid-cols-2">
              {select("highest_qualification", "Highest Qualification", [
                "10th",
                "12th",
                "Diploma",
                "ITI",
                "Bachelor's Degree",
                "Master's Degree",
                "PhD",
                "Other",
              ])}

              {input("degree", "Degree / Course", "e.g. B.Tech, BCA, MCA")}

              {input("stream", "Stream / Specialization", "e.g. Computer Science")}

              {input("college_name", "College Name", "Enter college name")}

              {input("university_name", "University Name", "Enter university name")}

              {input("passing_year", "Passing Year", "e.g. 2026", "number")}

              {input("percentage", "Percentage / CGPA equivalent", "Enter percentage", "number")}
            </div>
          </section>

          {/* Experience */}
          <section className="rounded-2xl bg-white p-6 shadow-sm sm:p-8">
            <h2 className="mb-6 text-xl font-bold text-slate-900">
              03. Work Experience
            </h2>

            <div className="grid gap-5 md:grid-cols-2">
              {select("experience_type", "Experience Type", [
                "Fresher",
                "Experienced",
                "Internship",
              ])}

              {profile.experience_type !== "Fresher" && (
                <>
                  {input("company_name", "Company Name", "Enter company name")}

                  {input("job_role", "Previous Job Role", "Enter your role")}

                  {input(
                    "experience_years",
                    "Total Experience (Years)",
                    "e.g. 2.5",
                    "number"
                  )}

                  {textarea(
                    "work_description",
                    "Work Description",
                    "Describe your previous work and responsibilities"
                  )}
                </>
              )}
            </div>

            {profile.experience_type === "Fresher" && (
              <p className="mt-4 rounded-xl bg-blue-50 p-4 text-sm text-blue-800">
                Great! As a fresher, you can continue to the job
                preferences section.
              </p>
            )}
          </section>

          {/* Job Preferences */}
          <section className="rounded-2xl bg-white p-6 shadow-sm sm:p-8">
            <h2 className="mb-2 text-xl font-bold text-slate-900">
              04. Job Preferences
            </h2>

            <p className="mb-6 text-sm text-slate-500">
              Tell us what type of job you are looking for.
            </p>

            <div className="grid gap-5 md:grid-cols-2">
              {select("desired_job_role", "Desired Job Role", [
                "DevOps Engineer",
                "Cloud Engineer",
                "AWS Engineer",
                "GCP Engineer",
                "AI / ML Engineer",
                "Software Developer",
                "Data Analyst",
                "System Administrator",
                "Other",
              ])}

              {input(
                "preferred_location",
                "Preferred Job Location",
                "e.g. Pune, Mumbai, Bengaluru, Remote"
              )}

              {input(
                "expected_ctc",
                "Expected CTC",
                "e.g. 5 LPA - 8 LPA"
              )}

              {textarea(
                "skills",
                "Technical Skills",
                "e.g. Linux, Docker, Kubernetes, AWS, GCP, Jenkins, Python"
              )}
            </div>
          </section>

          <div className="flex flex-col gap-4 rounded-2xl bg-white p-6 shadow-sm sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="font-semibold text-slate-900">
                Ready to start your career journey?
              </p>
              <p className="mt-1 text-sm text-slate-500">
                You can update your details later.
              </p>
            </div>

            <button
              type="submit"
              disabled={saving}
              className="rounded-xl bg-blue-700 px-8 py-4 font-bold text-white transition hover:bg-blue-800 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {saving ? "Saving Profile..." : "Save Profile & Continue"}
            </button>
          </div>

        </form>

        <footer className="py-6 text-center text-xs text-slate-500">
          © {new Date().getFullYear()} EXELIXI. Developed by Dutikrushna Naik.
        </footer>

      </div>
    </main>
  );
}
