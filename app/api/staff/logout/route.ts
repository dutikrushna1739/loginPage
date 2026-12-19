
import { NextResponse } from "next/server";

export async function POST(request: Request) {
  const response = NextResponse.redirect(
    new URL("/admin/login", request.url)
  );

  // Clear only Staff Admin session.
  response.cookies.set("staff_session", "", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 0,
  });

  // Keep Super Admin session active.

  return response;
}
