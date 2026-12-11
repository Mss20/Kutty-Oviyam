import { NextResponse } from "next/server";
import { cookies } from "next/headers";

import { verifyToken } from "@/lib/auth";

export async function GET() {
  try {
    const cookieStore = await cookies();

    const token = cookieStore.get("kutty_oviyam_token")?.value;

    // No JWT cookie
    if (!token) {
      return NextResponse.json(
        {
          success: false,
          authenticated: false,
          message: "Not logged in",
        },
        { status: 401 }
      );
    }

    // Verify JWT
    const payload = await verifyToken(token);

    // Invalid or expired JWT
    if (!payload) {
      return NextResponse.json(
        {
          success: false,
          authenticated: false,
          message: "Invalid or expired token",
        },
        { status: 401 }
      );
    }

    // Return logged-in parent/child information
    return NextResponse.json(
      {
        success: true,
        authenticated: true,
        user: {
          id: payload.userId,
          firstName: payload.firstName,
          lastName: payload.lastName,
          username: payload.username || payload.firstName,
          parentEmail: payload.parentEmail,
        },
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("Authentication check error:", error);

    return NextResponse.json(
      {
        success: false,
        authenticated: false,
        message: "Authentication failed",
      },
      { status: 401 }
    );
  }
}