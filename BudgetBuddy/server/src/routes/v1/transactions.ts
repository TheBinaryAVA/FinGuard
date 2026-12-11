import { Router } from "express";
import { z } from "zod";
import { Transaction } from "../../models/transaction.js";
import { authGuard } from "../../middleware/auth.js";
import { validate } from "../../middleware/validate.js";
import { decryptSensitive, encryptSensitive } from "../../services/crypto.js";

export const transactionRouter = Router();
transactionRouter.use(authGuard);

const objectId = z.string().regex(/^[a-f\d]{24}$/i);
const transactionBody = z.object({
  type: z.enum(["income", "expense"]),
  amountMinor: z.number().int().positive(),
  currency: z.string().length(3).toUpperCase(),
  category: z.string().trim().min(1).max(60),
  description: z.string().trim().max(300).optional(),
  notes: z.string().max(2_000).optional(),
  date: z.string().datetime()
}).strict();

transactionRouter.get("/", validate(z.object({
  body: z.object({}).strict(),
  query: z.object({
    page: z.coerce.number().int().positive().default(1),
    limit: z.coerce.number().int().min(1).max(100).default(25),
    type: z.enum(["income", "expense"]).optional(),
    category: z.string().max(60).optional(),
    from: z.string().datetime().optional(),
    to: z.string().datetime().optional()
  }).strict(),
  params: z.object({}).strict()
}).strict()), async (req, res, next) => {
  try {
    const queryParams = req.query as unknown as {
      page: number;
      limit: number;
      type?: "income" | "expense";
      category?: string;
      from?: string;
      to?: string;
    };
    const query: Record<string, unknown> = { userId: req.user!.id };
    if (queryParams.type) query.type = queryParams.type;
    if (queryParams.category) query.category = queryParams.category;
    if (queryParams.from || queryParams.to) {
      query.date = {};
      if (queryParams.from) (query.date as Record<string, Date>).$gte = new Date(queryParams.from);
      if (queryParams.to) (query.date as Record<string, Date>).$lte = new Date(queryParams.to);
    }
    const page = queryParams.page;
    const limit = queryParams.limit;
    const [items, total] = await Promise.all([
      Transaction.find(query).sort({ date: -1 }).skip((page - 1) * limit).limit(limit).lean(),
      Transaction.countDocuments(query)
    ]);
    res.json({
      items: items.map((item) => ({
        ...item,
        notes: item.notesEncrypted ? decryptSensitive(item.notesEncrypted) : undefined,
        notesEncrypted: undefined
      })),
      pagination: { page, limit, total, pages: Math.ceil(total / limit) }
    });
  } catch (error) {
    next(error);
  }
});

transactionRouter.post("/", validate(z.object({
  body: transactionBody,
  query: z.object({}).strict(),
  params: z.object({}).strict()
}).strict()), async (req, res, next) => {
  try {
    const created = await Transaction.create({
      ...req.body,
      date: new Date(req.body.date),
      userId: req.user!.id,
      notesEncrypted: req.body.notes ? encryptSensitive(req.body.notes) : undefined
    });
    res.status(201).json(created);
  } catch (error) {
    next(error);
  }
});

transactionRouter.patch("/:id", validate(z.object({
  body: transactionBody.partial(),
  query: z.object({}).strict(),
  params: z.object({ id: objectId }).strict()
}).strict()), async (req, res, next) => {
  try {
    const update: Record<string, unknown> = { ...req.body };
    if (req.body.date) update.date = new Date(req.body.date);
    if (req.body.notes !== undefined) update.notesEncrypted = req.body.notes ? encryptSensitive(req.body.notes) : null;
    delete update.notes;
    const item = await Transaction.findOneAndUpdate(
      { _id: req.params.id, userId: req.user!.id },
      { $set: update },
      { returnDocument: "after", runValidators: true }
    );
    if (!item) {
      res.status(404).json({ error: "Transaction not found" });
      return;
    }
    res.json(item);
  } catch (error) {
    next(error);
  }
});

transactionRouter.delete("/:id", validate(z.object({
  body: z.object({}).strict(),
  query: z.object({}).strict(),
  params: z.object({ id: objectId }).strict()
}).strict()), async (req, res, next) => {
  try {
    const deleted = await Transaction.findOneAndDelete({ _id: req.params.id, userId: req.user!.id });
    if (!deleted) {
      res.status(404).json({ error: "Transaction not found" });
      return;
    }
    res.status(204).end();
  } catch (error) {
    next(error);
  }
});
