
import { NextResponse } from "next/server";
import { compare } from "bcryptjs";
import { SignJWT } from "jose";
import pool from "@/lib/db";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  try {
    const body = await request.json();

    const email = String(body.email || "").trim().toLowerCase();
    const password = String(body.password || "");

    if (!email || !password) {
      return NextResponse.json(
        { message: "Email and password are required." },
        { status: 400 }
      );
    }

    const result = await pool.query(
      `SELECT id, full_name, email, password_hash, role
       FROM admins
       WHERE LOWER(email) = $1`,
      [email]
    );

    if (result.rows.length === 0) {
      return NextResponse.json(
        { message: "Invalid email or password." },
        { status: 401 }
      );
    }

    const admin = result.rows[0];

    const passwordMatch = await compare(
      password,
      admin.password_hash
    );

    if (!passwordMatch) {
      return NextResponse.json(
        { message: "Invalid email or password." },
        { status: 401 }
      );
    }

    if (admin.role !== "super_admin") {
      return NextResponse.json(
        {
          message:
            "This is Super Admin Login. Please use Staff Admin Login."
        },
        { status: 403 }
      );
    }

    const secret = process.env.SESSION_SECRET;

    if (!secret || secret.length < 32) {
      throw new Error("SESSION_SECRET is not configured correctly.");
    }

    const secretKey = new TextEncoder().encode(secret);

    const token = await new SignJWT({
      role: "admin",
      adminRole: "super_admin",
      email: admin.email,
      fullName: admin.full_name,
    })
      .setProtectedHeader({ alg: "HS256" })
      .setSubject(String(admin.id))
      .setIssuedAt()
      .setExpirationTime("7d")
      .sign(secretKey);

    const response = NextResponse.json({
      message: "Super Admin login successful.",
      admin: {
        id: admin.id,
        fullName: admin.full_name,
        email: admin.email,
        role: "super_admin",
      },
    });

    // Set Super Admin session.
    // Do not delete the Staff Admin session.
    response.cookies.set("admin_session", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: 7 * 24 * 60 * 60,
    });

    return response;
  } catch (error) {
    console.error("Super Admin login error:", error);

    return NextResponse.json(
      { message: "Something went wrong. Please try again." },
      { status: 500 }
    );
  }
}
