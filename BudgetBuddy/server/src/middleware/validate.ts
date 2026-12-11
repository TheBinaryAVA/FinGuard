import type { NextFunction, Request, Response } from "express";
import type { ZodType } from "zod";

export function validate(schema: ZodType) {
  return (req: Request, res: Response, next: NextFunction): void => {
    const parsed = schema.safeParse({ body: req.body, query: req.query, params: req.params });
    if (!parsed.success) {
      res.status(400).json({
        error: "Validation failed",
        details: parsed.error.flatten()
      });
      return;
    }
    const data = parsed.data as {
      body?: Record<string, unknown>;
      query?: Record<string, unknown>;
      params?: Record<string, unknown>;
    };
    req.body = data.body ?? {};
    const query = req.query as unknown as Record<string, unknown>;
    for (const key of Object.keys(query)) delete query[key];
    Object.assign(query, data.query ?? {});
    const params = req.params as unknown as Record<string, unknown>;
    for (const key of Object.keys(params)) delete params[key];
    Object.assign(params, data.params ?? {});
    next();
  };
}
