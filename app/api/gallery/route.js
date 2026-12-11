import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import connectDB from "@/lib/mongodb";
import { verifyToken } from "@/lib/auth";
import Drawing from "@/models/drawing";

// GET /api/gallery - Fetch all drawings for the logged-in child
export async function GET() {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get("kutty_oviyam_token")?.value;

    if (!token) {
      return NextResponse.json(
        { success: false, message: "Unauthorized" },
        { status: 401 }
      );
    }

    const payload = await verifyToken(token);
    if (!payload) {
      return NextResponse.json(
        { success: false, message: "Invalid token" },
        { status: 401 }
      );
    }

    await connectDB();

    const drawings = await Drawing.find({ userId: payload.userId })
      .sort({ createdAt: -1 })
      .lean();

    return NextResponse.json({
      success: true,
      drawings,
    });
  } catch (error) {
    console.error("GET gallery error:", error);
    return NextResponse.json(
      { success: false, message: "Failed to fetch gallery drawings" },
      { status: 500 }
    );
  }
}

// POST /api/gallery - Save a new drawing
export async function POST(request) {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get("kutty_oviyam_token")?.value;

    if (!token) {
      return NextResponse.json(
        { success: false, message: "Unauthorized" },
        { status: 401 }
      );
    }

    const payload = await verifyToken(token);
    if (!payload) {
      return NextResponse.json(
        { success: false, message: "Invalid token" },
        { status: 401 }
      );
    }

    const body = await request.json();
    const { title, imageData, activityId, category = "tracing" } = body;

    if (!title || !imageData) {
      return NextResponse.json(
        { success: false, message: "Title and imageData are required" },
        { status: 400 }
      );
    }

    await connectDB();

    const newDrawing = await Drawing.create({
      userId: payload.userId,
      title: title.trim(),
      imageData,
      activityId: activityId || null,
      category,
    });

    return NextResponse.json(
      {
        success: true,
        message: "Drawing saved to gallery successfully!",
        drawing: newDrawing,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("POST gallery error:", error);
    return NextResponse.json(
      { success: false, message: "Failed to save drawing" },
      { status: 500 }
    );
  }
}
