import mongoose from "mongoose";

const rewardSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    type: {
      type: String,
      required: true,
      enum: [
        "master-tracer",
        "master-drawer",
        "master-colorist",
        "star",
        "badge",
        "trophy",
        "milestone",
      ],
    },
    title: {
      type: String,
      required: true,
    },
    category: {
      type: String,
      enum: ["tracing", "drawing", "coloring"],
      default: "tracing",
    },
    requiredActivities: {
      type: Number,
      default: 0,
    },
    stars: {
      type: Number,
      default: 3,
    },
    earnedAt: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: true,
  }
);

// Prevent duplicate reward records per user by title
rewardSchema.index({ userId: 1, title: 1 }, { unique: true });

const Reward =
  mongoose.models.Reward || mongoose.model("Reward", rewardSchema);

export default Reward;


