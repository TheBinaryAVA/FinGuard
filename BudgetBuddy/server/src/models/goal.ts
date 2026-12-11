import { Schema, model, Types } from "mongoose";

const goalSchema = new Schema(
  {
    userId: { type: Types.ObjectId, ref: "User", required: true },
    name: { type: String, required: true, trim: true, maxlength: 100 },
    targetMinor: { type: Number, required: true, min: 1 },
    savedMinor: { type: Number, required: true, min: 0, default: 0 },
    targetDate: { type: Date, required: true },
    type: { type: String, enum: ["emergency", "debt", "purchase"], required: true }
  },
  { timestamps: true }
);

goalSchema.index({ userId: 1, targetDate: 1 });

export const Goal = model("Goal", goalSchema);
