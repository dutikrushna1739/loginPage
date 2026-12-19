
import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { jwtVerify } from "jose";
import pool from "@/lib/db";

export const dynamic = "force-dynamic";

async function verifySuperAdmin(): Promise<boolean> {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get("admin_session")?.value;
    const secret = process.env.SESSION_SECRET;

    if (!token || !secret || secret.length < 32) {
      return false;
    }

    const { payload } = await jwtVerify(
      token,
      new TextEncoder().encode(secret)
    );

    if (payload.role !== "admin" || !payload.sub) {
      return false;
    }

    const result = await pool.query(
      "SELECT role FROM admins WHERE id = $1",
      [String(payload.sub)]
    );

    return result.rows.length > 0 &&
      result.rows[0].role === "super_admin";
  } catch {
    return false;
  }
}

export async function GET() {
  try {
    if (!(await verifySuperAdmin())) {
      return NextResponse.json(
        { success: false, message: "Only Super Admin can access company settings." },
        { status: 403 }
      );
    }

    const result = await pool.query(
      "SELECT * FROM company_settings ORDER BY id ASC LIMIT 1"
    );

    return NextResponse.json({
      success: true,
      company: result.rows[0] || null,
    });
  } catch (error) {
    console.error("Company settings GET error:", error);

    return NextResponse.json(
      { success: false, message: "Failed to load company settings." },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    if (!(await verifySuperAdmin())) {
      return NextResponse.json(
        { success: false, message: "Only Super Admin can update company settings." },
        { status: 403 }
      );
    }

    const body = await request.json();

    const values = [
      String(body.company_name || "").trim(),
      String(body.website || "").trim(),
      String(body.email || "").trim(),
      String(body.mobile || "").trim(),
      String(body.office_address || "").trim(),
      String(body.linkedin_url || "").trim(),
      String(body.instagram_url || "").trim(),
      String(body.description || "").trim(),
      String(body.logo_url || "").trim(),
    ];

    if (!values[0]) {
      return NextResponse.json(
        { success: false, message: "Company name is required." },
        { status: 400 }
      );
    }

    const existing = await pool.query(
      "SELECT id FROM company_settings ORDER BY id ASC LIMIT 1"
    );

    let result;

    if (existing.rows.length > 0) {
      result = await pool.query(
        `UPDATE company_settings SET
          company_name=$1,
          website=$2,
          email=$3,
          mobile=$4,
          office_address=$5,
          linkedin_url=$6,
          instagram_url=$7,
          description=$8,
          logo_url=$9,
          updated_at=CURRENT_TIMESTAMP
         WHERE id=$10
         RETURNING *`,
        [...values, existing.rows[0].id]
      );
    } else {
      result = await pool.query(
        `INSERT INTO company_settings (
          company_name,
          website,
          email,
          mobile,
          office_address,
          linkedin_url,
          instagram_url,
          description,
          logo_url
        ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9)
        RETURNING *`,
        values
      );
    }

    return NextResponse.json({
      success: true,
      message: "Company profile saved successfully.",
      company: result.rows[0],
    });
  } catch (error) {
    console.error("Company settings POST error:", error);

    return NextResponse.json(
      { success: false, message: "Failed to save company settings." },
      { status: 500 }
    );
  }
}
