import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import connectDB from "@/lib/mongodb";
import { verifyToken } from "@/lib/auth";
import TracingProgress from "@/models/tracingProgress";

import { calculateTracingStarsAndCompletion } from "@/lib/tracing-data";

export async function GET(request, { params }) {
  try {
    const { activityId } = await params;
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

    const progress = await TracingProgress.findOne({
      userId: payload.userId,
      activityId,
    }).lean();

    let sanitizedProgress = null;
    if (progress) {
      const raw = typeof progress.progress === "number" ? progress.progress : Number(progress.progress) || 0;
      const p = Math.max(0, Math.min(100, Math.round(raw)));
      const { stars, completed } = calculateTracingStarsAndCompletion(p);

      sanitizedProgress = {
        ...progress,
        progress: p,
        stars,
        completed,
      };
    }

    return NextResponse.json({
      success: true,
      progress: sanitizedProgress,
    });
  } catch (error) {
    console.error("GET single activity progress error:", error);
    return NextResponse.json(
      { success: false, message: "Failed to fetch activity progress" },
      { status: 500 }
    );
  }
}
