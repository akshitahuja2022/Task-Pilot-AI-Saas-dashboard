import mongoose from "mongoose";

const activitySchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    action: { type: String, required: true }, // project_created, task_completed ...
    message: { type: String, required: true },
    entityType: { type: String, enum: ["project", "task"] },
    entityId: mongoose.Schema.Types.ObjectId,
  },
  { timestamps: { createdAt: true, updatedAt: false } },
);

activitySchema.index({ userId: 1, createdAt: -1 });

export default mongoose.model("Activity", activitySchema);
