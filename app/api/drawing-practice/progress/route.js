import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import connectDB from "@/lib/mongodb";
import { verifyToken } from "@/lib/auth";
import ActivityProgress from "@/models/activityProgress";

// GET /api/drawing-practice/progress - Fetch logged-in child's drawing practice completions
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
      category: "drawing",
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
    console.error("GET drawing practice progress error:", error);
    return NextResponse.json(
      { success: false, message: "Failed to fetch drawing progress" },
      { status: 500 }
    );
  }
}

// POST /api/drawing-practice/progress - Mark a drawing practice activity as completed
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
        category: "drawing",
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
    console.error("POST drawing practice progress error:", error);
    return NextResponse.json(
      { success: false, message: "Failed to save drawing progress" },
      { status: 500 }
    );
  }
}
