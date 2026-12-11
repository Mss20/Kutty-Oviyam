import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import connectDB from "@/lib/mongodb";
import { verifyToken } from "@/lib/auth";
import TracingProgress from "@/models/tracingProgress";
import ActivityProgress from "@/models/activityProgress";
import Reward from "@/models/reward";

// Exactly 15 Tracing Activities
const VALID_TRACING_IDS = [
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
];

// Exactly 25 Drawing Practice Activities
const VALID_DRAWING_IDS = Array.from({ length: 25 }, (_, i) => {
  const idStr = String(i + 1).padStart(2, "0");
  return `drawing-${idStr}`;
});

// Exactly 10 Coloring Practice Activities
const VALID_COLORING_IDS = Array.from({ length: 10 }, (_, i) => {
  const idStr = String(i + 1).padStart(2, "0");
  return `coloring-${idStr}`;
});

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

    // 1. Clean up old non-master rewards for this child if any exist
    await Reward.deleteMany({
      userId: payload.userId,
      type: { $nin: ["master-tracer", "master-drawer", "master-colorist"] },
    });

    // 2. Compute Tracing Progress
    // STRICT RULE: Only fully completed activities count.
    // A tracing activity is completed ONLY when progress reaches 100% full tracing.
    // Scores below 100% (including 40%, 75%, 90%) must NOT count as completed.
    const tracingRecords = await TracingProgress.find({
      userId: payload.userId,
      activityId: { $in: VALID_TRACING_IDS },
      completed: true,
      progress: { $gte: 100 },
    }).lean();

    const uniqueCompletedTracing = new Set(
      tracingRecords
        .filter((r) => r.progress >= 100)
        .map((r) => r.activityId)
    );
    const tracingCompleted = Math.min(15, uniqueCompletedTracing.size);
    const isMasterTracerUnlocked = tracingCompleted >= 15;

    // 3. Compute Drawing Practice Progress
    // Exactly 25 drawing cards.
    // Master Drawer unlocks only when 25 / 25 are completed.
    // Strictly separated from Tracing and Coloring.
    const drawingRecords = await ActivityProgress.find({
      userId: payload.userId,
      category: "drawing",
      activityId: { $in: VALID_DRAWING_IDS },
      completed: true,
    }).lean();

    const uniqueCompletedDrawing = new Set(
      drawingRecords.map((r) => r.activityId)
    );
    const drawingCompleted = Math.min(25, uniqueCompletedDrawing.size);
    const isMasterDrawerUnlocked = drawingCompleted >= 25;

    // 4. Compute Coloring Practice Progress
    // Exactly 10 coloring cards.
    // Master Colorist unlocks only when 10 / 10 are completed.
    // Strictly separated from Tracing and Drawing.
    const coloringRecords = await ActivityProgress.find({
      userId: payload.userId,
      category: "coloring",
      activityId: { $in: VALID_COLORING_IDS },
      completed: true,
    }).lean();

    const uniqueCompletedColoring = new Set(
      coloringRecords.map((r) => r.activityId)
    );
    const coloringCompleted = Math.min(10, uniqueCompletedColoring.size);
    const isMasterColoristUnlocked = coloringCompleted >= 10;

    // 5. Idempotently record unlocked master rewards in DB without duplicates
    if (isMasterTracerUnlocked) {
      await Reward.findOneAndUpdate(
        { userId: payload.userId, type: "master-tracer" },
        {
          $set: {
            title: "Little Picasso – Master Tracer",
            category: "tracing",
            requiredActivities: 15,
            stars: 3,
          },
          $setOnInsert: {
            userId: payload.userId,
            type: "master-tracer",
            earnedAt: new Date(),
          },
        },
        { upsert: true, new: true }
      );
    }

    if (isMasterDrawerUnlocked) {
      await Reward.findOneAndUpdate(
        { userId: payload.userId, type: "master-drawer" },
        {
          $set: {
            title: "Little Leonardo – Master Drawer",
            category: "drawing",
            requiredActivities: 25,
            stars: 3,
          },
          $setOnInsert: {
            userId: payload.userId,
            type: "master-drawer",
            earnedAt: new Date(),
          },
        },
        { upsert: true, new: true }
      );
    }

    if (isMasterColoristUnlocked) {
      await Reward.findOneAndUpdate(
        { userId: payload.userId, type: "master-colorist" },
        {
          $set: {
            title: "Little Van Gogh – Master Colorist",
            category: "coloring",
            requiredActivities: 10,
            stars: 3,
          },
          $setOnInsert: {
            userId: payload.userId,
            type: "master-colorist",
            earnedAt: new Date(),
          },
        },
        { upsert: true, new: true }
      );
    }


    // 6. Calculate total master rewards unlocked (0 to 3)
    let totalMasterUnlocked = 0;
    if (isMasterTracerUnlocked) totalMasterUnlocked++;
    if (isMasterDrawerUnlocked) totalMasterUnlocked++;
    if (isMasterColoristUnlocked) totalMasterUnlocked++;

    // 7. Exactly THREE Master Artist Rewards
    const masterRewards = [
      {
        id: "master-tracer",
        type: "master-tracer",
        icon: "🎨",
        artist: "Little Picasso",
        role: "Master Tracer",
        title: "Little Picasso – Master Tracer",
        category: "tracing",
        categoryLabel: "Tracing Line",
        description: "Complete all 15 tracing activities.",
        progressCurrent: tracingCompleted,
        progressTotal: 15,
        progressText: `${tracingCompleted} / 15`,
        unlocked: isMasterTracerUnlocked,
        badgeTitle: "🏆 Master Tracer",
        actionUrl: "/tracing-line",
        actionText: "Practice Tracing ✏️",
      },
      {
        id: "master-drawer",
        type: "master-drawer",
        icon: "🖌️",
        artist: "Little Leonardo",
        role: "Master Drawer",
        title: "Little Leonardo – Master Drawer",
        category: "drawing",
        categoryLabel: "Drawing Practice",
        description: "Complete all 25 Drawing Practice activities.",
        progressCurrent: drawingCompleted,
        progressTotal: 25,
        progressText: `${drawingCompleted} / 25`,
        unlocked: isMasterDrawerUnlocked,
        badgeTitle: "🏆 Master Drawer",
        actionUrl: "/drawing-practice",
        actionText: "Practice Drawing 🎨",
      },
      {
        id: "master-colorist",
        type: "master-colorist",
        icon: "🖍️",
        artist: "Little Van Gogh",
        role: "Master Colorist",
        title: "Little Van Gogh – Master Colorist",
        category: "coloring",
        categoryLabel: "Coloring Practice",
        description: "Complete all 10 Coloring Practice activities.",
        progressCurrent: coloringCompleted,
        progressTotal: 10,
        progressText: `${coloringCompleted} / 10`,
        unlocked: isMasterColoristUnlocked,
        badgeTitle: "🏆 Master Colorist",
        actionUrl: "/coloring",
        actionText: "Practice Coloring 🌈",
      },
    ];

    return NextResponse.json({
      success: true,
      stats: {
        totalMasterUnlocked,
        totalMasterRewards: 3,
        tracing: {
          completed: tracingCompleted,
          total: 15,
          percentage: Math.round((tracingCompleted / 15) * 100),
        },
        drawing: {
          completed: drawingCompleted,
          total: 25,
          percentage: Math.round((drawingCompleted / 25) * 100),
        },
        coloring: {
          completed: coloringCompleted,
          total: 10,
          percentage: Math.round((coloringCompleted / 10) * 100),
        },
      },
      masterRewards,
    });
  } catch (error) {
    console.error("GET rewards error:", error);
    return NextResponse.json(
      { success: false, message: "Failed to fetch rewards" },
      { status: 500 }
    );
  }
}
