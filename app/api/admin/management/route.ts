
import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import { jwtVerify } from "jose";
import { hash } from "bcryptjs";
import pool from "@/lib/db";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

async function verifySuperAdmin() {
  const cookieStore = await cookies();
  const token = cookieStore.get("admin_session")?.value;

  if (!token || !process.env.SESSION_SECRET) {
    return null;
  }

  try {
    const secret = new TextEncoder().encode(
      process.env.SESSION_SECRET
    );

    const { payload } = await jwtVerify(token, secret);

    if (payload.role !== "admin" || !payload.sub) {
      return null;
    }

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

    return Number(payload.sub);
  } catch {
    return null;
  }
}

function forbiddenResponse() {
  return NextResponse.json(
    { message: "Super Admin access required." },
    { status: 403 }
  );
}

export async function GET() {
  try {
    const superAdminId = await verifySuperAdmin();

    if (!superAdminId) {
      return forbiddenResponse();
    }

    const admins = await pool.query(
      `SELECT id, full_name, email, mobile, role, created_at
       FROM admins
       ORDER BY created_at ASC`
    );

    const students = await pool.query(
      `SELECT s.id, s.full_name, s.email, s.mobile
       FROM students s
       WHERE NOT EXISTS (
         SELECT 1
         FROM admins a
         WHERE LOWER(a.email) = LOWER(s.email)
       )
       ORDER BY s.full_name ASC`
    );

    return NextResponse.json({
      admins: admins.rows,
      students: students.rows,
    });
  } catch (error) {
    console.error("Admin management GET error:", error);

    return NextResponse.json(
      { message: "Unable to load admin accounts." },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  const superAdminId = await verifySuperAdmin();

  if (!superAdminId) {
    return forbiddenResponse();
  }

  let client;

  try {
    const body = await request.json();
    const action = String(body.action || "");

    client = await pool.connect();
    await client.query("BEGIN");

    if (action === "create") {
      const fullName = String(body.fullName || "").trim();
      const email = String(body.email || "").trim().toLowerCase();
      const mobile = String(body.mobile || "").trim();
      const password = String(body.password || "");

      if (
        !fullName ||
        !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
        password.length < 8
      ) {
        await client.query("ROLLBACK");

        return NextResponse.json(
          {
            message:
              "Enter a valid name, email and password of at least 8 characters.",
          },
          { status: 400 }
        );
      }

      const existing = await client.query(
        `SELECT id FROM admins WHERE LOWER(email) = $1
         UNION
         SELECT id FROM students WHERE LOWER(email) = $1`,
        [email]
      );

      if (existing.rows.length > 0) {
        await client.query("ROLLBACK");

        return NextResponse.json(
          { message: "This email already belongs to an account." },
          { status: 409 }
        );
      }

      const passwordHash = await hash(password, 12);

      await client.query(
        `INSERT INTO admins
         (full_name, email, mobile, password_hash, role)
         VALUES ($1, $2, $3, $4, 'admin')`,
        [fullName, email, mobile || null, passwordHash]
      );

      await client.query("COMMIT");

      return NextResponse.json({
        message: "New Admin account created successfully.",
      });
    }

    if (action === "promote") {
      const studentId = Number(body.studentId);

      if (!Number.isInteger(studentId) || studentId <= 0) {
        await client.query("ROLLBACK");

        return NextResponse.json(
          { message: "Valid student ID is required." },
          { status: 400 }
        );
      }

      const student = await client.query(
        `SELECT id, full_name, email, mobile, password_hash
         FROM students
         WHERE id = $1`,
        [studentId]
      );

      if (student.rows.length === 0) {
        await client.query("ROLLBACK");

        return NextResponse.json(
          { message: "Student account not found." },
          { status: 404 }
        );
      }

      const selectedStudent = student.rows[0];

      if (!selectedStudent.password_hash) {
        await client.query("ROLLBACK");

        return NextResponse.json(
          { message: "Student password information is unavailable." },
          { status: 400 }
        );
      }

      const existingAdmin = await client.query(
        `SELECT id
         FROM admins
         WHERE LOWER(email) = LOWER($1)`,
        [selectedStudent.email]
      );

      if (existingAdmin.rows.length > 0) {
        await client.query("ROLLBACK");

        return NextResponse.json(
          { message: "This account already has Admin access." },
          { status: 409 }
        );
      }

      await client.query(
        `INSERT INTO admins
         (full_name, email, mobile, password_hash, role)
         VALUES ($1, $2, $3, $4, 'admin')`,
        [
          selectedStudent.full_name,
          selectedStudent.email,
          selectedStudent.mobile || null,
          selectedStudent.password_hash,
        ]
      );

      await client.query("COMMIT");

      return NextResponse.json({
        message: "Student successfully promoted to Admin.",
      });
    }

    if (action === "revoke") {
      const adminId = Number(body.adminId);

      if (
        !Number.isInteger(adminId) ||
        adminId <= 0 ||
        adminId === superAdminId
      ) {
        await client.query("ROLLBACK");

        return NextResponse.json(
          { message: "Invalid Admin account or own account cannot be removed." },
          { status: 400 }
        );
      }

      const target = await client.query(
        `SELECT id, role
         FROM admins
         WHERE id = $1`,
        [adminId]
      );

      if (target.rows.length === 0) {
        await client.query("ROLLBACK");

        return NextResponse.json(
          { message: "Admin account not found." },
          { status: 404 }
        );
      }

      if (target.rows[0].role === "super_admin") {
        await client.query("ROLLBACK");

        return NextResponse.json(
          { message: "Super Admin access cannot be removed here." },
          { status: 403 }
        );
      }

      await client.query(
        `DELETE FROM admins WHERE id = $1`,
        [adminId]
      );

      await client.query("COMMIT");

      return NextResponse.json({
        message: "Admin access removed successfully.",
      });
    }

    await client.query("ROLLBACK");

    return NextResponse.json(
      { message: "Invalid action." },
      { status: 400 }
    );
  } catch (error) {
    if (client) {
      try {
        await client.query("ROLLBACK");
      } catch {}
    }

    console.error("Admin management POST error:", error);

    return NextResponse.json(
      { message: "Something went wrong. Please try again." },
      { status: 500 }
    );
  } finally {
    client?.release();
  }
}
