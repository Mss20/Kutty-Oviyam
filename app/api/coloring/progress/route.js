import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import connectDB from "@/lib/mongodb";
import { verifyToken } from "@/lib/auth";
import ActivityProgress from "@/models/activityProgress";

// GET /api/coloring/progress - Fetch logged-in child's coloring practice completions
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

    const records = await ActivityProgress.find({
      userId: payload.userId,
      category: "coloring",
      completed: true,
    })
      .select("activityId completedAt")
      .lean();

    const completedIds = records.map((r) => r.activityId);

    return NextResponse.json({
      success: true,
      completedIds,
      totalCompleted: completedIds.length,
    });
  } catch (error) {
    console.error("GET coloring progress error:", error);
    return NextResponse.json(
      { success: false, message: "Failed to fetch coloring progress" },
      { status: 500 }
    );
  }
}

// POST /api/coloring/progress - Mark a coloring practice activity as completed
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
    const { activityId } = body;

    if (!activityId) {
      return NextResponse.json(
        { success: false, message: "activityId is required" },
        { status: 400 }
      );
    }

    await connectDB();

    const record = await ActivityProgress.findOneAndUpdate(
      {
        userId: payload.userId,
        category: "coloring",
        activityId,
      },
      {
        $set: {
          completed: true,
          completedAt: new Date(),
        },
      },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    );

    return NextResponse.json({
      success: true,
      activity: record,
    });
  } catch (error) {
    console.error("POST coloring progress error:", error);
    return NextResponse.json(
      { success: false, message: "Failed to save coloring progress" },
      { status: 500 }
    );
  }
}
