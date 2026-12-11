import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import connectDB from "@/lib/mongodb";
import { verifyToken } from "@/lib/auth";
import TracingProgress from "@/models/tracingProgress";
import Reward from "@/models/reward";
import Drawing from "@/models/drawing";

import { calculateTracingStarsAndCompletion } from "@/lib/tracing-data";

// Exactly 15 Valid Tracing Activities
const VALID_TRACING_ACTIVITIES = new Set([
  // Shape (5)
  "shape-circle",
  "shape-square",
  "shape-triangle",
  "shape-rectangle",
  "shape-star",
  // Half (5)
  "half-butterfly",
  "half-flower",
  "half-leaf",
  "half-house",
  "half-face",
  // Full (5)
  "full-apple",
  "full-fish",
  "full-cat",
  "full-car",
  "full-elephant",
]);

const VALID_MODULES = new Set(["shape", "half", "full"]);

// GET /api/tracing/progress - Get all tracing progress records for logged-in user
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
    if (!payload || !payload.userId) {
      return NextResponse.json(
        { success: false, message: "Invalid token" },
        { status: 401 }
      );
    }

    await connectDB();

    const rawProgress = await TracingProgress.find({ userId: payload.userId }).lean();

    // Sanitize progress records according to the strict full-tracing rule:
    // Below 100% (including 40%, 75%, 90%): 0 stars, not completed.
    // 100%: exactly 3 stars, completed.
    const progress = rawProgress
      .filter((item) => VALID_TRACING_ACTIVITIES.has(item.activityId))
      .map((item) => {
        const raw = typeof item.progress === "number" ? item.progress : Number(item.progress) || 0;
        const p = Math.max(0, Math.min(100, Math.round(raw)));
        const { stars, completed } = calculateTracingStarsAndCompletion(p);

        return {
          ...item,
          progress: p,
          stars,
          completed,
        };
      });

    return NextResponse.json({
      success: true,
      progress,
    });
  } catch (error) {
    console.error("GET tracing progress error:", error);
    return NextResponse.json(
      { success: false, message: "Failed to fetch progress" },
      { status: 500 }
    );
  }
}

// POST /api/tracing/progress - Save or update activity progress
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
    if (!payload || !payload.userId) {
      return NextResponse.json(
        { success: false, message: "Invalid token" },
        { status: 401 }
      );
    }

    const body = await request.json();
    const {
      activityId,
      module,
      progress,
      accuracy,
      title,
    } = body;

    // Validate activity ID and module against exact 15 activities
    if (!activityId || !VALID_TRACING_ACTIVITIES.has(activityId)) {
      return NextResponse.json(
        { success: false, message: "Invalid or missing activityId" },
        { status: 400 }
      );
    }

    if (!module || !VALID_MODULES.has(module)) {
      return NextResponse.json(
        { success: false, message: "Invalid or missing module" },
        { status: 400 }
      );
    }

    // Exact numeric comparison rule - clamped between 0% and 100%
    const rawP = typeof progress === "number" ? progress : Number(progress) || 0;
    const numProgress = Math.max(0, Math.min(100, Math.round(rawP)));
    const rawAcc = typeof accuracy === "number" ? accuracy : Number(accuracy) || numProgress;
    const numAccuracy = Math.max(0, Math.min(100, Math.round(rawAcc)));

    await connectDB();

    // Check existing record to preserve child's high score and completion status
    const existing = await TracingProgress.findOne({
      userId: payload.userId,
      activityId,
    });

    const bestProgress = existing
      ? Math.max(existing.progress || 0, numProgress)
      : numProgress;

    const bestAccuracy = existing
      ? Math.max(existing.accuracy || 0, numAccuracy)
      : numAccuracy;

    // Strict Rule via single source of truth:
    // Below 100% (including 40%, 75%, 90%): 0 stars, not completed.
    // 100%: exactly 3 stars, completed.
    const { stars, completed } = calculateTracingStarsAndCompletion(bestProgress);

    // Upsert TracingProgress record for authenticated child
    const updatedProgress = await TracingProgress.findOneAndUpdate(
      { userId: payload.userId, activityId },
      {
        $set: {
          module,
          completed,
          progress: bestProgress,
          accuracy: bestAccuracy,
          stars,
          completedAt: completed ? (existing?.completedAt || new Date()) : null,
        },
        $inc: { attempts: 1 },
      },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    );

    // If fully completed (progress >= 100%), record reward stars
    if (completed) {
      await Reward.findOneAndUpdate(
        { userId: payload.userId, title: `Completed ${title || activityId}` },
        {
          $set: {
            type: "star",
            stars: 3,
            earnedAt: new Date(),
          },
        },
        { upsert: true }
      );

      // Save or update completed tracing artwork in Drawing collection for Gallery
      if (body.imageData) {
        try {
          await Drawing.findOneAndUpdate(
            { userId: payload.userId, activityId },
            {
              $set: {
                title: title || activityId,
                imageData: body.imageData,
                category: "tracing",
              },
            },
            { upsert: true, new: true }
          );
        } catch (drawErr) {
          console.warn("Failed to record tracing artwork in gallery:", drawErr);
        }
      }
    }

    return NextResponse.json({
      success: true,
      progress: updatedProgress,
    });
  } catch (error) {
    console.error("POST tracing progress error:", error);
    return NextResponse.json(
      { success: false, message: "Failed to save progress" },
      { status: 500 }
    );
  }
}
