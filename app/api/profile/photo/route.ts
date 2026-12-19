
import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { jwtVerify } from "jose";
import pool from "@/lib/db";

export async function POST(request: Request) {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get("student_session")?.value;

    if (!token) {
      return NextResponse.json(
        { message: "Please login first." },
        { status: 401 }
      );
    }

    const secret = process.env.SESSION_SECRET;

    if (!secret) {
      return NextResponse.json(
        { message: "Server configuration error." },
        { status: 500 }
      );
    }

    const { payload } = await jwtVerify(
      token,
      new TextEncoder().encode(secret)
    );

    if (payload.role !== "student" || !payload.sub) {
      return NextResponse.json(
        { message: "Unauthorized access." },
        { status: 403 }
      );
    }

    const formData = await request.formData();
    const file = formData.get("photo");

    if (!(file instanceof File)) {
      return NextResponse.json(
        { message: "Please select a photo." },
        { status: 400 }
      );
    }

    const allowedTypes = [
      "image/jpeg",
      "image/png",
      "image/webp",
    ];

    if (!allowedTypes.includes(file.type)) {
      return NextResponse.json(
        { message: "Only JPG, PNG and WEBP images are allowed." },
        { status: 400 }
      );
    }

    if (file.size > 2 * 1024 * 1024) {
      return NextResponse.json(
        { message: "Photo size must be less than 2 MB." },
        { status: 400 }
      );
    }

    const buffer = Buffer.from(await file.arrayBuffer());
    const photo = `data:${file.type};base64,${buffer.toString("base64")}`;

    await pool.query(
      `UPDATE students
       SET profile_photo = $1
       WHERE id = $2`,
      [photo, payload.sub]
    );

    return NextResponse.json({
      success: true,
      message: "Profile photo updated successfully!",
      photo,
    });
  } catch (error) {
    console.error("Profile photo upload error:", error);

    return NextResponse.json(
      { message: "Unable to upload profile photo." },
      { status: 500 }
    );
  }
}
