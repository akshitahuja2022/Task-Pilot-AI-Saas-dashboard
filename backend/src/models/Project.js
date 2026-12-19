import mongoose from "mongoose";

const projectSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    name: { type: String, required: true, trim: true, maxlength: 100 },
    description: { type: String, trim: true, default: "" },
    status: {
      type: String,
      enum: ["planning", "active", "completed"],
      default: "planning",
    },
    startDate: Date,
    deadline: Date,
  },
  { timestamps: true },
);

projectSchema.index({ userId: 1, createdAt: -1 });
projectSchema.index({ userId: 1, status: 1 });

export default mongoose.model("Project", projectSchema);
