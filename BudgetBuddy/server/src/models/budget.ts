import { Schema, model, Types } from "mongoose";

const budgetSchema = new Schema(
  {
    userId: { type: Types.ObjectId, ref: "User", required: true },
    category: { type: String, required: true, trim: true },
    limitMinor: { type: Number, required: true, min: 1 },
    period: { type: String, enum: ["monthly", "weekly"], required: true },
    startDate: { type: Date, required: true },
    alertThresholdPercent: { type: Number, min: 1, max: 100, default: 80 }
  },
  { timestamps: true }
);

budgetSchema.index({ userId: 1, category: 1, period: 1 }, { unique: true });

export const Budget = model("Budget", budgetSchema);
