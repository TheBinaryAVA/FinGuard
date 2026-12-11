import { Router } from "express";
import { z } from "zod";
import { authGuard } from "../../middleware/auth.js";
import { validate } from "../../middleware/validate.js";
import { LearningProgress } from "../../models/learning-progress.js";

export const learnRouter = Router();
learnRouter.use(authGuard);

const modules = [
  { id: "compounding", title: "Compound interest", quiz: ["What compounds?", "Time"] },
  { id: "emergency-fund", title: "Emergency fund", quiz: ["What reserve?", "3–6 months"] },
  { id: "index-funds", title: "Index funds", quiz: ["What tracks?", "A market index"] },
  { id: "tax-basics", title: "Tax basics", quiz: ["What is taxable?", "Income"] }
];

learnRouter.get("/modules", (_req, res) => {
  res.json({ items: modules });
});

learnRouter.post("/progress", validate(z.object({
  body: z.object({
    moduleId: z.enum(["compounding", "emergency-fund", "index-funds", "tax-basics"]),
    completed: z.boolean(),
    score: z.number().int().min(0).max(100).optional()
  }).strict(),
  query: z.object({}).strict(),
  params: z.object({}).strict()
}).strict()), async (req, res, next) => {
  try {
    const progress = await LearningProgress.findOneAndUpdate(
      { userId: req.user!.id, moduleId: req.body.moduleId },
      {
        $set: {
          completed: req.body.completed,
          score: req.body.score,
          completedAt: req.body.completed ? new Date() : null
        }
      },
      { upsert: true, returnDocument: "after", runValidators: true }
    );
    res.json(progress);
  } catch (error) {
    next(error);
  }
});
