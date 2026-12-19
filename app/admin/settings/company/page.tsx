
"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";

type Company = {
  company_name: string;
  website: string;
  email: string;
  mobile: string;
  office_address: string;
  linkedin_url: string;
  instagram_url: string;
  description: string;
  logo_url: string;
};

const emptyCompany: Company = {
  company_name: "EXELIXI",
  website: "https://exelixi.co.in/",
  email: "",
  mobile: "",
  office_address: "",
  linkedin_url: "https://linkedin.com/in/exelixi-tech-a3146b43a",
  instagram_url: "https://instagram.com/exelixi_tech",
  description: "",
  logo_url: "",
};

export default function CompanySettingsPage() {
  const [company, setCompany] = useState<Company>(emptyCompany);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadCompany() {
      try {
        const response = await fetch("/api/admin/settings/company");
        const data = await response.json();

        if (response.ok && data.company) {
          setCompany({ ...emptyCompany, ...data.company });
        } else if (!response.ok) {
          setError(data.message || "Failed to load company profile");
        }
      } catch {
        setError("Unable to connect to server");
      } finally {
        setLoading(false);
      }
    }

    loadCompany();
  }, []);

  function updateField(field: keyof Company, value: string) {
    setCompany((previous) => ({
      ...previous,
      [field]: value,
    }));
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setMessage("");
    setError("");

    try {
      const response = await fetch("/api/admin/settings/company", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(company),
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.message || "Failed to save company profile");
        return;
      }

      setCompany({ ...emptyCompany, ...data.company });
      setMessage("Company profile saved successfully!");
    } catch {
      setError("Unable to connect to server");
    } finally {
      setSaving(false);
    }
  }

  const inputClass =
    "w-full rounded-xl border border-gray-300 bg-white px-4 py-3 text-gray-900 outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100";

  const labelClass = "mb-2 block text-sm font-semibold text-gray-700";

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gray-50 text-gray-600">
        Loading company settings...
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="flex flex-wrap items-center justify-between gap-4 border-b bg-white px-6 py-5 md:px-10">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            Company Profile
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            Manage your Exelixi company information
          </p>
        </div>

        <Link
          href="/admin/settings"
          className="rounded-xl border border-gray-300 px-5 py-2.5 font-semibold text-gray-700 hover:bg-gray-100"
        >
          Back to Settings
        </Link>
      </header>

      <main className="mx-auto max-w-5xl px-5 py-8">
        <form
          onSubmit={handleSubmit}
          className="space-y-7 rounded-2xl border border-gray-200 bg-white p-6 shadow-sm md:p-9"
        >
          <div>
            <h2 className="text-xl font-bold text-gray-900">
              Company Information
            </h2>
            <p className="mt-1 text-sm text-gray-500">
              Enter the official details of your company.
            </p>
          </div>

          {message && (
            <div className="rounded-xl bg-green-50 p-4 text-sm font-medium text-green-700">
              {message}
            </div>
          )}

          {error && (
            <div className="rounded-xl bg-red-50 p-4 text-sm font-medium text-red-700">
              {error}
            </div>
          )}

          <div className="grid gap-5 md:grid-cols-2">
            <div>
              <label className={labelClass}>Company Name *</label>
              <input
                className={inputClass}
                value={company.company_name}
                onChange={(e) => updateField("company_name", e.target.value)}
                required
              />
            </div>

            <div>
              <label className={labelClass}>Website</label>
              <input
                className={inputClass}
                type="url"
                value={company.website}
                onChange={(e) => updateField("website", e.target.value)}
                placeholder="https://example.com"
              />
            </div>

            <div>
              <label className={labelClass}>Company Email</label>
              <input
                className={inputClass}
                type="email"
                value={company.email}
                onChange={(e) => updateField("email", e.target.value)}
                placeholder="info@exelixi.co.in"
              />
            </div>

            <div>
              <label className={labelClass}>Contact Number</label>
              <input
                className={inputClass}
                value={company.mobile}
                onChange={(e) => updateField("mobile", e.target.value)}
                placeholder="Enter contact number"
              />
            </div>

            <div>
              <label className={labelClass}>LinkedIn URL</label>
              <input
                className={inputClass}
                type="url"
                value={company.linkedin_url}
                onChange={(e) => updateField("linkedin_url", e.target.value)}
                placeholder="https://linkedin.com/..."
              />
            </div>

            <div>
              <label className={labelClass}>Instagram URL</label>
              <input
                className={inputClass}
                type="url"
                value={company.instagram_url}
                onChange={(e) => updateField("instagram_url", e.target.value)}
                placeholder="https://instagram.com/..."
              />
            </div>
          </div>

          <div>
            <label className={labelClass}>Office Address</label>
            <textarea
              className={inputClass}
              rows={3}
              value={company.office_address}
              onChange={(e) => updateField("office_address", e.target.value)}
              placeholder="Enter complete office address"
            />
          </div>

          <div>
            <label className={labelClass}>Company Description</label>
            <textarea
              className={inputClass}
              rows={5}
              value={company.description}
              onChange={(e) => updateField("description", e.target.value)}
              placeholder="Describe Exelixi, its training programs and services..."
            />
          </div>

          <div>
            <label className={labelClass}>Company Logo URL</label>
            <input
              className={inputClass}
              type="url"
              value={company.logo_url}
              onChange={(e) => updateField("logo_url", e.target.value)}
              placeholder="https://example.com/logo.png"
            />
            <p className="mt-2 text-xs text-gray-500">
              You can add a logo image URL here. Logo file upload can be added separately.
            </p>
          </div>

          <div className="flex flex-wrap gap-3 border-t border-gray-100 pt-6">
            <button
              type="submit"
              disabled={saving}
              className="rounded-xl bg-blue-700 px-8 py-3 font-semibold text-white hover:bg-blue-800 disabled:opacity-60"
            >
              {saving ? "Saving..." : "Save Company Profile"}
            </button>

            <Link
              href="/admin/settings"
              className="rounded-xl border border-gray-300 px-8 py-3 font-semibold text-gray-700 hover:bg-gray-100"
            >
              Cancel
            </Link>
          </div>
        </form>
      </main>
    </div>
  );
}
