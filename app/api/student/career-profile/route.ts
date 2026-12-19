
import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { jwtVerify } from "jose";
import pool from "@/lib/db";

export const dynamic = "force-dynamic";

async function getStudentId() {
  const cookieStore = await cookies();
  const token = cookieStore.get("student_session")?.value;

  if (!token) return null;

  const secret = process.env.SESSION_SECRET;
  if (!secret || secret.length < 32) return null;

  try {
    const { payload } = await jwtVerify(
      token,
      new TextEncoder().encode(secret)
    );

    if (payload.role !== "student" || !payload.studentId) {
      return null;
    }

    return Number(payload.studentId);
  } catch {
    return null;
  }
}

// GET: Fetch logged-in student's career profile
export async function GET() {
  try {
    const studentId = await getStudentId();

    if (!studentId) {
      return NextResponse.json(
        { success: false, message: "Please login again." },
        { status: 401 }
      );
    }

    const result = await pool.query(
      `SELECT *
       FROM student_career_profiles
       WHERE student_id = $1`,
      [studentId]
    );

    return NextResponse.json({
      success: true,
      profile: result.rows[0] || null,
    });
  } catch (error) {
    console.error("Career profile GET error:", error);

    return NextResponse.json(
      { success: false, message: "Unable to load profile." },
      { status: 500 }
    );
  }
}

// POST: Save or update logged-in student's career profile
export async function POST(request: Request) {
  try {
    const studentId = await getStudentId();

    if (!studentId) {
      return NextResponse.json(
        { success: false, message: "Please login again." },
        { status: 401 }
      );
    }

    const body = await request.json();

    const fields = [
      "date_of_birth",
      "gender",
      "address",
      "city",
      "state",
      "pincode",
      "highest_qualification",
      "degree",
      "stream",
      "college_name",
      "university_name",
      "passing_year",
      "percentage",
      "experience_type",
      "company_name",
      "job_role",
      "experience_years",
      "work_description",
      "desired_job_role",
      "preferred_location",
      "expected_ctc",
      "skills",
    ] as const;

    const values = fields.map((field) => {
      const value = body[field];

      if (value === undefined || value === null || value === "") {
        return null;
      }

      return typeof value === "string" ? value.trim() : value;
    });

    const data = Object.fromEntries(
      fields.map((field, index) => [field, values[index]])
    );

    if (data.passing_year !== null) {
      const year = Number(data.passing_year);

      if (!Number.isInteger(year) || year < 1950 || year > 2100) {
        return NextResponse.json(
          { success: false, message: "Please enter a valid passing year." },
          { status: 400 }
        );
      }

      data.passing_year = year;
    }

    if (data.percentage !== null) {
      const percentage = Number(data.percentage);

      if (!Number.isFinite(percentage) || percentage < 0 || percentage > 100) {
        return NextResponse.json(
          { success: false, message: "Percentage must be between 0 and 100." },
          { status: 400 }
        );
      }

      data.percentage = percentage;
    }

    if (data.experience_years !== null) {
      const years = Number(data.experience_years);

      if (!Number.isFinite(years) || years < 0 || years > 99) {
        return NextResponse.json(
          { success: false, message: "Please enter valid experience years." },
          { status: 400 }
        );
      }

      data.experience_years = years;
    }

    const activelyLooking = body.actively_looking !== false;
    const profileCompleted = body.profile_completed === true;

    await pool.query(
      `INSERT INTO student_career_profiles (
        student_id,
        date_of_birth,
        gender,
        address,
        city,
        state,
        pincode,
        highest_qualification,
        degree,
        stream,
        college_name,
        university_name,
        passing_year,
        percentage,
        experience_type,
        company_name,
        job_role,
        experience_years,
        work_description,
        desired_job_role,
        preferred_location,
        expected_ctc,
        skills,
        actively_looking,
        profile_completed,
        updated_at
      )
      VALUES (
        $1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12,
        $13, $14, $15, $16, $17, $18, $19, $20, $21, $22, $23,
        $24, $25, CURRENT_TIMESTAMP
      )
      ON CONFLICT (student_id)
      DO UPDATE SET
        date_of_birth = EXCLUDED.date_of_birth,
        gender = EXCLUDED.gender,
        address = EXCLUDED.address,
        city = EXCLUDED.city,
        state = EXCLUDED.state,
        pincode = EXCLUDED.pincode,
        highest_qualification = EXCLUDED.highest_qualification,
        degree = EXCLUDED.degree,
        stream = EXCLUDED.stream,
        college_name = EXCLUDED.college_name,
        university_name = EXCLUDED.university_name,
        passing_year = EXCLUDED.passing_year,
        percentage = EXCLUDED.percentage,
        experience_type = EXCLUDED.experience_type,
        company_name = EXCLUDED.company_name,
        job_role = EXCLUDED.job_role,
        experience_years = EXCLUDED.experience_years,
        work_description = EXCLUDED.work_description,
        desired_job_role = EXCLUDED.desired_job_role,
        preferred_location = EXCLUDED.preferred_location,
        expected_ctc = EXCLUDED.expected_ctc,
        skills = EXCLUDED.skills,
        actively_looking = EXCLUDED.actively_looking,
        profile_completed = EXCLUDED.profile_completed,
        updated_at = CURRENT_TIMESTAMP`,
      [studentId, ...values, activelyLooking, profileCompleted]
    );

    return NextResponse.json({
      success: true,
      message: "Career profile saved successfully!",
    });
  } catch (error) {
    console.error("Career profile POST error:", error);

    return NextResponse.json(
      { success: false, message: "Unable to save career profile." },
      { status: 500 }
    );
  }
}
