import mongoose from "mongoose";

const activityProgressSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    category: {
      type: String,
      required: true,
      enum: ["drawing", "coloring"],
      index: true,
    },
    activityId: {
      type: String,
      required: true,
      index: true,
    },
    completed: {
      type: Boolean,
      default: true,
    },
    completedAt: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: true,
  }
);

// Compound index so each child has exactly one record per activity per category
activityProgressSchema.index(
  { userId: 1, category: 1, activityId: 1 },
  { unique: true }
);

const ActivityProgress =
  mongoose.models.ActivityProgress ||
  mongoose.model("ActivityProgress", activityProgressSchema);

export default ActivityProgress;
