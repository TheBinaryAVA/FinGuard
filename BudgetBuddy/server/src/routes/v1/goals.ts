import { Router } from "express";
import { z } from "zod";
import { authGuard } from "../../middleware/auth.js";
import { validate } from "../../middleware/validate.js";
import { Goal } from "../../models/goal.js";

export const goalRouter = Router();
goalRouter.use(authGuard);

const objectId = z.string().regex(/^[a-f\d]{24}$/i);
const goalBody = z.object({
  name: z.string().trim().min(1).max(100),
  targetMinor: z.number().int().positive(),
  savedMinor: z.number().int().min(0).default(0),
  targetDate: z.string().datetime(),
  type: z.enum(["emergency", "debt", "purchase"])
}).strict();

goalRouter.get("/", async (req, res, next) => {
  try {
    const goals = await Goal.find({ userId: req.user!.id }).sort({ targetDate: 1 }).lean();
    const now = new Date();
    res.json({
      items: goals.map((goal) => {
        const months = Math.max(1, Math.ceil((goal.targetDate.getTime() - now.getTime()) / 2_629_800_000));
        return {
          ...goal,
          remainingMinor: Math.max(0, goal.targetMinor - goal.savedMinor),
          monthlyProjectionMinor: Math.ceil(Math.max(0, goal.targetMinor - goal.savedMinor) / months),
          progressPercent: Math.round((goal.savedMinor / goal.targetMinor) * 10_000) / 100
        };
      })
    });
  } catch (error) {
    next(error);
  }
});

goalRouter.post("/", validate(z.object({
  body: goalBody,
  query: z.object({}).strict(),
  params: z.object({}).strict()
}).strict()), async (req, res, next) => {
  try {
    const created = await Goal.create({
      ...req.body,
      userId: req.user!.id,
      targetDate: new Date(req.body.targetDate)
    });
    res.status(201).json(created);
  } catch (error) {
    next(error);
  }
});

goalRouter.patch("/:id", validate(z.object({
  body: goalBody.partial(),
  query: z.object({}).strict(),
  params: z.object({ id: objectId }).strict()
}).strict()), async (req, res, next) => {
  try {
    const update = { ...req.body };
    if (req.body.targetDate) update.targetDate = new Date(req.body.targetDate);
    const item = await Goal.findOneAndUpdate(
      { _id: req.params.id, userId: req.user!.id },
      { $set: update },
      { returnDocument: "after", runValidators: true }
    );
    if (!item) {
      res.status(404).json({ error: "Goal not found" });
      return;
    }
    res.json(item);
  } catch (error) {
    next(error);
  }
});

goalRouter.delete("/:id", validate(z.object({
  body: z.object({}).strict(),
  query: z.object({}).strict(),
  params: z.object({ id: objectId }).strict()
}).strict()), async (req, res, next) => {
  try {
    const deleted = await Goal.findOneAndDelete({ _id: req.params.id, userId: req.user!.id });
    if (!deleted) {
      res.status(404).json({ error: "Goal not found" });
      return;
    }
    res.status(204).end();
  } catch (error) {
    next(error);
  }
});
