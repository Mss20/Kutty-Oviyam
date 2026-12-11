import mongoose from "mongoose";

const drawingSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    title: {
      type: String,
      required: true,
      trim: true,
    },
    imageData: {
      type: String,
      required: true, // Base64 data URL
    },
    activityId: {
      type: String,
      default: null,
    },
    category: {
      type: String,
      default: "tracing", // 'tracing', 'coloring', 'freehand'
    },
  },
  {
    timestamps: true,
  }
);

const Drawing =
  mongoose.models.Drawing || mongoose.model("Drawing", drawingSchema);

export default Drawing;
