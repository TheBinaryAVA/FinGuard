import { Router } from "express";
import { authGuard } from "../../middleware/auth.js";
import { Transaction } from "../../models/transaction.js";
import { summarizeMinor, percentOfMinor } from "../../services/money.js";

export const analyticsRouter = Router();
analyticsRouter.use(authGuard);

analyticsRouter.get("/summary", async (req, res, next) => {
  try {
    const now = new Date();
    const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
    const transactions = await Transaction.find({
      userId: req.user!.id,
      date: { $gte: monthStart, $lte: now }
    }).select("type amountMinor").lean();
    const summary = summarizeMinor(translations(transactions));
    res.json({
      ...summary,
      savingsRatePercent: percentOfMinor(summary.netMinor, summary.incomeMinor)
    });
  } catch (error) {
    next(error);
  }
});

analyticsRouter.get("/cash-flow", async (req, res, next) => {
  try {
    const rows = await Transaction.aggregate([
      { $match: { userId: req.user!.id } },
      {
        $group: {
          _id: {
            year: { $year: "$date" },
            month: { $month: "$date" },
            type: "$type"
          },
          amountMinor: { $sum: "$amountMinor" }
        }
      },
      { $sort: { "_id.year": 1, "_id.month": 1 } }
    ]);
    res.json({ items: rows });
  } catch (error) {
    next(error);
  }
});

function translations(items: Array<{ type: "income" | "expense"; amountMinor: number }>) {
  return items;
}
