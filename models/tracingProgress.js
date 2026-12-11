import mongoose from "mongoose";

const tracingProgressSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    activityId: {
      type: String,
      required: true,
      index: true,
    },
    module: {
      type: String,
      required: true,
      enum: ["shape", "half", "full"],
      index: true,
    },
    completed: {
      type: Boolean,
      default: false,
    },
    attempts: {
      type: Number,
      default: 0,
    },
    accuracy: {
      type: Number,
      default: 0,
      min: 0,
      max: 100,
    },
    progress: {
      type: Number,
      default: 0,
      min: 0,
      max: 100,
    },
    stars: {
      type: Number,
      default: 0,
      min: 0,
      max: 3,
    },
    completedAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

// Compound index so each user has one record per activity
tracingProgressSchema.index({ userId: 1, activityId: 1 }, { unique: true });

const TracingProgress =
  mongoose.models.TracingProgress ||
  mongoose.model("TracingProgress", tracingProgressSchema);

export default TracingProgress;
