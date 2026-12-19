
import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { jwtVerify } from "jose";
import pool from "@/lib/db";

export const dynamic = "force-dynamic";

async function getSuperAdminId() {
  const cookieStore = await cookies();
  const token = cookieStore.get("admin_session")?.value;
  const secret = process.env.SESSION_SECRET;

  if (!token || !secret || secret.length < 32) return null;

  try {
    const { payload } = await jwtVerify(
      token,
      new TextEncoder().encode(secret)
    );

    if (payload.role !== "admin" || !payload.sub) {
      return null;
    }

    // Verify current role from database.
    const result = await pool.query(
      `SELECT id, role
       FROM admins
       WHERE id = $1`,
      [Number(payload.sub)]
    );

    if (
      result.rows.length === 0 ||
      result.rows[0].role !== "super_admin"
    ) {
      return null;
    }

    return String(result.rows[0].id);
  } catch {
    return null;
  }
}

// Get Super Admin profile
export async function GET() {
  try {
    const adminId = await getSuperAdminId();

    if (!adminId) {
      return NextResponse.json(
        {
          success: false,
          message: "Super Admin access required.",
        },
        { status: 403 }
      );
    }

    const result = await pool.query(
      `SELECT id, full_name, email, mobile, created_at
       FROM admins
       WHERE id = $1 AND role = 'super_admin'`,
      [adminId]
    );

    if (result.rows.length === 0) {
      return NextResponse.json(
        { success: false, message: "Super Admin not found." },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      admin: result.rows[0],
    });
  } catch (error) {
    console.error("Admin settings GET error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Unable to load admin profile.",
      },
      { status: 500 }
    );
  }
}

// Update Super Admin profile
export async function POST(request: Request) {
  try {
    const adminId = await getSuperAdminId();

    if (!adminId) {
      return NextResponse.json(
        {
          success: false,
          message: "Super Admin access required.",
        },
        { status: 403 }
      );
    }

    const body = await request.json();

    const fullName = String(body.full_name || "").trim();
    const email = String(body.email || "").trim().toLowerCase();
    const mobile = String(body.mobile || "").trim();

    if (!fullName || !email) {
      return NextResponse.json(
        {
          success: false,
          message: "Name and email are required.",
        },
        { status: 400 }
      );
    }

    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailPattern.test(email)) {
      return NextResponse.json(
        { success: false, message: "Enter a valid email address." },
        { status: 400 }
      );
    }

    if (mobile && !/^[0-9+\-\s()]{7,20}$/.test(mobile)) {
      return NextResponse.json(
        { success: false, message: "Enter a valid mobile number." },
        { status: 400 }
      );
    }

    const duplicate = await pool.query(
      `SELECT id
       FROM admins
       WHERE LOWER(email) = $1 AND id <> $2`,
      [email, adminId]
    );

    if (duplicate.rows.length > 0) {
      return NextResponse.json(
        {
          success: false,
          message: "This email is already used by another admin.",
        },
        { status: 409 }
      );
    }

    const result = await pool.query(
      `UPDATE admins
       SET full_name = $1, email = $2, mobile = $3
       WHERE id = $4 AND role = 'super_admin'
       RETURNING id, full_name, email, mobile, created_at`,
      [fullName, email, mobile || null, adminId]
    );

    if (result.rows.length === 0) {
      return NextResponse.json(
        { success: false, message: "Super Admin not found." },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      message: "Super Admin profile updated successfully.",
      admin: result.rows[0],
    });
  } catch (error) {
    console.error("Admin settings POST error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Unable to update admin profile.",
      },
      { status: 500 }
    );
  }
}
