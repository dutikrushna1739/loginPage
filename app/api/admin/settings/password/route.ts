
import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { jwtVerify } from "jose";
import bcrypt from "bcryptjs";
import pool from "@/lib/db";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get("admin_session")?.value;
    const secret = process.env.SESSION_SECRET;

    if (!token || !secret || secret.length < 32) {
      return NextResponse.json(
        { success: false, message: "Please login again." },
        { status: 401 }
      );
    }

    let adminId: string;

    try {
      const { payload } = await jwtVerify(
        token,
        new TextEncoder().encode(secret)
      );

      if (payload.role !== "admin" || !payload.sub) {
        return NextResponse.json(
          { success: false, message: "Unauthorized access." },
          { status: 401 }
        );
      }

      adminId = String(payload.sub);
    } catch {
      return NextResponse.json(
        { success: false, message: "Invalid session. Please login again." },
        { status: 401 }
      );
    }

    // Verify that the logged-in account is Super Admin.
    const adminResult = await pool.query(
      "SELECT id, password_hash, role FROM admins WHERE id = $1",
      [adminId]
    );

    if (adminResult.rows.length === 0) {
      return NextResponse.json(
        { success: false, message: "Admin account not found." },
        { status: 404 }
      );
    }

    if (adminResult.rows[0].role !== "super_admin") {
      return NextResponse.json(
        { success: false, message: "Only Super Admin can change this password." },
        { status: 403 }
      );
    }

    const body = await request.json();

    const currentPassword = String(body.currentPassword || "");
    const newPassword = String(body.newPassword || "");
    const confirmPassword = String(body.confirmPassword || "");

    if (!currentPassword || !newPassword || !confirmPassword) {
      return NextResponse.json(
        { success: false, message: "All password fields are required." },
        { status: 400 }
      );
    }

    if (newPassword.length < 8) {
      return NextResponse.json(
        {
          success: false,
          message: "New password must contain at least 8 characters."
        },
        { status: 400 }
      );
    }

    if (newPassword !== confirmPassword) {
      return NextResponse.json(
        {
          success: false,
          message: "New password and confirm password do not match."
        },
        { status: 400 }
      );
    }

    if (currentPassword === newPassword) {
      return NextResponse.json(
        {
          success: false,
          message: "New password must be different from the current password."
        },
        { status: 400 }
      );
    }

    const passwordMatches = await bcrypt.compare(
      currentPassword,
      adminResult.rows[0].password_hash
    );

    if (!passwordMatches) {
      return NextResponse.json(
        { success: false, message: "Current password is incorrect." },
        { status: 400 }
      );
    }

    const hashedPassword = await bcrypt.hash(newPassword, 12);

    await pool.query(
      "UPDATE admins SET password_hash = $1 WHERE id = $2",
      [hashedPassword, adminId]
    );

    return NextResponse.json({
      success: true,
      message: "Admin password changed successfully."
    });
  } catch (error) {
    console.error("Admin password update error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Unable to change password. Please try again."
      },
      { status: 500 }
    );
  }
}
