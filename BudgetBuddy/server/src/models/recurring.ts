import { Schema, model, Types } from "mongoose";

const recurringSchema = new Schema(
  {
    userId: { type: Types.ObjectId, ref: "User", required: true },
    type: { type: String, enum: ["income", "expense"], required: true },
    amountMinor: { type: Number, required: true, min: 1 },
    category: { type: String, required: true },
    frequency: { type: String, enum: ["daily", "weekly", "monthly", "yearly"], required: true },
    nextDate: { type: Date, required: true },
    active: { type: Boolean, default: true }
  },
  { timestamps: true }
);

recurringSchema.index({ userId: 1, nextDate: 1 });

export const Recurring = model("Recurring", recurringSchema);
