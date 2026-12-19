
import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { jwtVerify } from "jose";
import pool from "@/lib/db";

export async function POST(request: Request) {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get("admin_session")?.value;

    if (!token) {
      return NextResponse.redirect(
        new URL("/admin/login", request.url)
      );
    }

    const secret = process.env.SESSION_SECRET;

    if (!secret) {
      return NextResponse.redirect(
        new URL("/admin/login", request.url)
      );
    }

    const secretKey = new TextEncoder().encode(secret);
    const { payload } = await jwtVerify(token, secretKey);

    if (payload.role !== "admin" || !payload.sub) {
      return NextResponse.redirect(
        new URL("/admin/login", request.url)
      );
    }

    const formData = await request.formData();
    const classId = Number(formData.get("classId"));

    if (!Number.isInteger(classId) || classId <= 0) {
      return NextResponse.redirect(
        new URL("/admin/live-classes?error=invalid", request.url)
      );
    }

    const result = await pool.query(
      "DELETE FROM live_classes WHERE id = $1 RETURNING id",
      [classId]
    );

    if (result.rows.length === 0) {
      return NextResponse.redirect(
        new URL("/admin/live-classes?error=not-found", request.url)
      );
    }

    return NextResponse.redirect(
      new URL("/admin/live-classes?deleted=success", request.url)
    );
  } catch (error) {
    console.error("Delete live class error:", error);

    return NextResponse.redirect(
      new URL("/admin/live-classes?error=delete", request.url)
    );
  }
}
