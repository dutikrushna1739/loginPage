
import Link from "next/link";

const courses = [
  {
    name: "DevOps Engineering",
    description: "Learn Docker, Kubernetes, Jenkins, Terraform and CI/CD.",
    icon: "⚙️",
  },
  {
    name: "Google Cloud (GCP)",
    description: "Master cloud infrastructure, Cloud Run and deployment.",
    icon: "☁️",
  },
  {
    name: "Artificial Intelligence",
    description: "Explore AI tools, machine learning and practical projects.",
    icon: "🤖",
  },
  {
    name: "AWS & Cloud Computing",
    description: "Learn cloud architecture and real-world deployment.",
    icon: "🚀",
  },
];

export default function Home() {
  return (
    <main className="min-h-screen bg-white text-slate-900">
      <nav className="flex flex-wrap items-center justify-between gap-4 px-6 py-5 md:px-16">
        <h1 className="text-3xl font-extrabold text-blue-700">
          EXELIXI
        </h1>

        <div className="hidden gap-8 font-medium md:flex">
          <a href="#home">Home</a>
          <a href="#courses">Courses</a>
          <a href="#placement">Placement</a>
          <a href="#about">About Us</a>
        </div>

        <div className="flex flex-wrap gap-2">
          <Link
            href="/login"
            className="rounded-lg bg-blue-700 px-4 py-3 font-semibold text-white hover:bg-blue-800"
          >
            Student Login
          </Link>

          <Link
            href="/admin/login"
            className="rounded-lg border border-blue-700 px-4 py-3 font-semibold text-blue-700 hover:bg-blue-50"
          >
            Admin Login
          </Link>
        </div>
      </nav>

      <section
        id="home"
        className="bg-gradient-to-r from-blue-950 to-blue-700 px-6 py-24 text-center text-white md:px-16"
      >
        <p className="mb-5 font-semibold tracking-widest text-blue-200">
          EDUCATION • TECHNOLOGY • CAREERS
        </p>

        <h2 className="mx-auto max-w-4xl text-4xl font-bold md:text-6xl">
          Build Skills. Build Careers.
        </h2>

        <p className="mx-auto mt-6 max-w-2xl text-lg text-blue-100">
          Learn industry-ready skills, work on real-time projects
          and prepare for your dream career with Exelixi.
        </p>

        <div className="mt-9 flex flex-wrap justify-center gap-4">
          <a
            href="#courses"
            className="rounded-lg bg-white px-7 py-3 font-bold text-blue-800"
          >
            Explore Courses
          </a>

          <Link
            href="/login"
            className="rounded-lg border border-white px-7 py-3 font-bold hover:bg-white hover:text-blue-800"
          >
            Student Login
          </Link>

          <Link
            href="/admin/login"
            className="rounded-lg border border-blue-200 bg-blue-900/40 px-7 py-3 font-bold text-white hover:bg-blue-900"
          >
            Admin Login
          </Link>
        </div>
      </section>

      <section id="courses" className="px-6 py-20 md:px-16">
        <div className="text-center">
          <h2 className="text-3xl font-bold md:text-4xl">
            Our Professional Courses
          </h2>
          <p className="mt-3 text-slate-600">
            Learn technology skills with practical projects.
          </p>
        </div>

        <div className="mt-12 grid gap-7 sm:grid-cols-2 lg:grid-cols-4">
          {courses.map((course) => (
            <div
              key={course.name}
              className="rounded-2xl border border-slate-200 p-7 shadow-sm transition hover:-translate-y-1 hover:shadow-lg"
            >
              <div className="text-4xl">{course.icon}</div>
              <h3 className="mt-5 text-xl font-bold">{course.name}</h3>
              <p className="mt-3 text-sm leading-6 text-slate-600">
                {course.description}
              </p>
              <Link
                href="/login"
                className="mt-6 inline-block font-semibold text-blue-700"
              >
                Learn More →
              </Link>
            </div>
          ))}
        </div>
      </section>

      <section
        id="placement"
        className="bg-blue-50 px-6 py-20 text-center md:px-16"
      >
        <h2 className="text-3xl font-bold">
          Learn Today. Get Placed Tomorrow.
        </h2>

        <p className="mx-auto mt-5 max-w-2xl text-slate-600">
          Industry-focused training, real-time projects and placement
          assistance to help students connect with career opportunities.
        </p>

        <div className="mt-10 grid gap-6 sm:grid-cols-3">
          <div className="rounded-xl bg-white p-7">
            <h3 className="text-3xl font-bold text-blue-700">100+</h3>
            <p className="mt-2 text-slate-600">Hiring Companies</p>
          </div>

          <div className="rounded-xl bg-white p-7">
            <h3 className="text-3xl font-bold text-blue-700">Real-Time</h3>
            <p className="mt-2 text-slate-600">Project Training</p>
          </div>

          <div className="rounded-xl bg-white p-7">
            <h3 className="text-3xl font-bold text-blue-700">100%</h3>
            <p className="mt-2 text-slate-600">Placement Support</p>
          </div>
        </div>
      </section>

      <section id="about" className="px-6 py-16 text-center">
        <h2 className="text-3xl font-bold">Why Choose Exelixi?</h2>
        <p className="mx-auto mt-4 max-w-2xl text-slate-600">
          Get trained, get skilled and get placement with
          industry-focused courses and practical learning.
        </p>
      </section>

      <footer className="bg-slate-950 px-6 py-10 text-center text-white">
        <h2 className="text-2xl font-bold">EXELIXI</h2>
        <p className="mt-3 text-slate-300">
          Get Trained. Get Skilled. Get Placement.
        </p>
        <p className="mt-5 text-sm text-slate-400">
          © 2026 Exelixi. All rights reserved.
        </p>
      </footer>
    </main>
  );
}
