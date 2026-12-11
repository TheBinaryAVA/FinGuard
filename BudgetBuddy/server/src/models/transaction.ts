import { Schema, model, Types } from "mongoose";

const transactionSchema = new Schema(
  {
    userId: { type: Types.ObjectId, ref: "User", required: true },
    type: { type: String, enum: ["income", "expense"], required: true },
    amountMinor: { type: Number, required: true, min: 1 },
    currency: { type: String, required: true, uppercase: true, default: "USD" },
    category: { type: String, required: true, trim: true, maxlength: 60 },
    description: { type: String, trim: true, maxlength: 300 },
    notesEncrypted: { type: String, default: null },
    date: { type: Date, required: true },
    recurringId: { type: Types.ObjectId, ref: "Recurring", default: null }
  },
  { timestamps: true }
);

transactionSchema.index({ userId: 1, date: -1 });
transactionSchema.index({ userId: 1, category: 1, date: -1 });

export const Transaction = model("Transaction", transactionSchema);
