import type { RequestHandler } from "express";
import cors from "cors";
import helmet from "helmet";
import mongoSanitize from "express-mongo-sanitize";
import { env } from "../config/env.js";

export const corsMiddleware = cors({
  origin: env.CLIENT_ORIGIN,
  credentials: true,
  methods: ["GET", "POST", "PATCH", "DELETE", "OPTIONS"]
});

export const helmetMiddleware = helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      scriptSrc: ["'self'"],
      styleSrc: ["'self'", "'unsafe-inline'"],
      imgSrc: ["'self'", "data:"],
      connectSrc: ["'self'", env.CLIENT_ORIGIN],
      frameAncestors: ["'none'"],
      objectSrc: ["'none'"],
      baseUri: ["'self'"]
    }
  },
  frameguard: { action: "deny" },
  hsts: { maxAge: 63_072_000, includeSubDomains: true, preload: true }
});

export const mongoSanitizeMiddleware: RequestHandler = (req, _res, next) => {
  try {
    for (const target of [req.body, req.params, req.query, req.headers]) {
      if (target && mongoSanitize.has(target)) {
        throw new Error("MongoDB operator rejected");
      }
      if (target) mongoSanitize.sanitize(target, { replaceWith: "_" });
    }
    next();
  } catch (error) {
    next(error);
  }
};
