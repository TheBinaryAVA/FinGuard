import { Router } from "express";
import { z } from "zod";
import { authGuard } from "../../middleware/auth.js";
import { aiLimiter } from "../../middleware/rate-limit.js";
import { validate } from "../../middleware/validate.js";
import { Transaction } from "../../models/transaction.js";
import { summarizeMinor } from "../../services/money.js";
import { streamCoach } from "../../services/ai-coach.js";

export const aiCoachRouter = Router();
aiCoachRouter.use(authGuard, aiLimiter);

aiCoachRouter.post("/stream", validate(z.object({
  body: z.object({ prompt: z.string().trim().min(1).max(500) }).strict(),
  query: z.object({}).strict(),
  params: z.object({}).strict()
}).strict()), async (req, res, next) => {
  try {
    const transactions = await Transaction.find({ userId: req.user!.id })
      .select("type amountMinor category date")
      .lean();
    const summary = summarizeMinor(translations(transactions));
    const metrics = {
      netMinor: summary.netMinor,
      incomeMinor: summary.incomeMinor,
      expenseMinor: summary.expenseMinor,
      categoryCount: new Set(transactions.map((item) => item.category)).size,
      transactionCount: transactions.length
    };
    res.setHeader("Content-Type", "text/event-stream");
    res.setHeader("Cache-Control", "no-cache");
    res.setHeader("Connection", "keep-alive");
    res.write(`data: ${JSON.stringify({ type: "metrics", metrics })}\n\n`);
    let streamed = false;
    await streamCoach(req.body.prompt, metrics, (text) => {
      streamed = true;
      res.write(`data: ${JSON.stringify({ type: "message", text })}\n\n`);
    });
    if (!streamed) {
      res.write(`data: ${JSON.stringify({ type: "message", text: "The coach is offline. Review your largest categories and maintain a 3–6 month emergency reserve." })}\n\n`);
    }
    res.write("data: [DONE]\n\n");
    res.end();
  } catch (error) {
    next(error);
  }
});

function translations(items: Array<{ type: "income" | "expense"; amountMinor: number }>) {
  return items;
}
