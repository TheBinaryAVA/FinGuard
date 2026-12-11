import { Schema, model, Types } from "mongoose";

const learningProgressSchema = new Schema(
  {
    userId: { type: Types.ObjectId, ref: "User", required: true },
    moduleId: { type: String, required: true },
    completed: { type: Boolean, default: false },
    score: { type: Number, min: 0, max: 100 },
    completedAt: { type: Date, default: null }
  },
  { timestamps: true }
);

learningProgressSchema.index({ userId: 1, moduleId: 1 }, { unique: true });

export const LearningProgress = model("LearningProgress", learningProgressSchema);
