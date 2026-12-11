import { Router } from "express";
import { z } from "zod";
import { authGuard } from "../../middleware/auth.js";
import { validate } from "../../middleware/validate.js";
import { Budget } from "../../models/budget.js";
import { Transaction } from "../../models/transaction.js";

export const budgetRouter = Router();
budgetRouter.use(authGuard);

const objectId = z.string().regex(/^[a-f\d]{24}$/i);
const bodySchema = z.object({
  category: z.string().trim().min(1).max(60),
  limitMinor: z.number().int().positive(),
  period: z.enum(["monthly", "weekly"]),
  startDate: z.string().datetime(),
  alertThresholdPercent: z.number().int().min(1).max(100).default(80)
}).strict();

budgetRouter.get("/", async (req, res, next) => {
  try {
    const budgets = await Budget.find({ userId: req.user!.id }).lean();
    const now = new Date();
    const start = new Date(now.getFullYear(), now.getMonth(), 1);
    const results = await Promise.all(budgets.map(async (budget) => {
      const spentMinor = await Transaction.aggregate([
        {
          $match: {
            userId: budget.userId,
            type: "expense",
            category: budget.category,
            date: { $gte: start, $lte: now }
          }
        },
        { $group: { _id: null, total: { $sum: "$amountMinor" } } }
      ]);
      const spent = spentMinor[0]?.total ?? 0;
      return {
        ...budget,
        spentMinor: spent,
        remainingMinor: Math.max(0, budget.limitMinor - spent),
        burnPercent: budget.limitMinor > 0 ? Math.round((spent / budget.limitMinor) * 10_000) / 100 : 0,
        alert: spent >= Math.ceil(budget.limitMinor * budget.alertThresholdPercent / 100)
      };
    }));
    res.json({ items: results });
  } catch (error) {
    next(error);
  }
});

budgetRouter.post("/", validate(z.object({
  body: bodySchema,
  query: z.object({}).strict(),
  params: z.object({}).strict()
}).strict()), async (req, res, next) => {
  try {
    const created = await Budget.create({
      ...req.body,
      userId: req.user!.id,
      startDate: new Date(req.body.startDate)
    });
    res.status(201).json(created);
  } catch (error) {
    next(error);
  }
});

budgetRouter.patch("/:id", validate(z.object({
  body: bodySchema.partial(),
  query: z.object({}).strict(),
  params: z.object({ id: objectId }).strict()
}).strict()), async (req, res, next) => {
  try {
    const update = { ...req.body };
    if (req.body.startDate) update.startDate = new Date(req.body.startDate);
    const item = await Budget.findOneAndUpdate(
      { _id: req.params.id, userId: req.user!.id },
      { $set: update },
      { returnDocument: "after", runValidators: true }
    );
    if (!item) {
      res.status(404).json({ error: "Budget not found" });
      return;
    }
    res.json(item);
  } catch (error) {
    next(error);
  }
});

budgetRouter.delete("/:id", validate(z.object({
  body: z.object({}).strict(),
  query: z.object({}).strict(),
  params: z.object({ id: objectId }).strict()
}).strict()), async (req, res, next) => {
  try {
    const deleted = await Budget.findOneAndDelete({ _id: req.params.id, userId: req.user!.id });
    if (!deleted) {
      res.status(404).json({ error: "Budget not found" });
      return;
    }
    res.status(204).end();
  } catch (error) {
    next(error);
  }
});
