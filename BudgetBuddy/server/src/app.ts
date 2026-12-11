import express from "express";
import cookieParser from "cookie-parser";
import { pinoHttp } from "pino-http";
import swaggerUi from "swagger-ui-express";
import YAML from "yaml";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { logger } from "./config/logger.js";
import { corsMiddleware, helmetMiddleware, mongoSanitizeMiddleware } from "./middleware/security.js";
import { errorHandler } from "./middleware/error-handler.js";
import { authRouter } from "./routes/v1/auth.js";
import { transactionRouter } from "./routes/v1/transactions.js";
import { budgetRouter } from "./routes/v1/budgets.js";
import { goalRouter } from "./routes/v1/goals.js";
import { analyticsRouter } from "./routes/v1/analytics.js";
import { aiCoachRouter } from "./routes/v1/ai-coach.js";
import { learnRouter } from "./routes/v1/learn.js";

const app = express();
app.disable("x-powered-by");
app.set("trust proxy", 1);
app.use(pinoHttp({ logger }));
app.use(helmetMiddleware);
app.use(corsMiddleware);
app.use(express.json({ limit: "100kb" }));
app.use(express.urlencoded({ extended: false, limit: "100kb" }));
app.use(cookieParser());
app.use(mongoSanitizeMiddleware);

app.get("/health", (_req, res) => res.json({ status: "ok" }));
app.use("/api/v1/auth", authRouter);
app.use("/api/v1/transactions", transactionRouter);
app.use("/api/v1/budgets", budgetRouter);
app.use("/api/v1/goals", goalRouter);
app.use("/api/v1/analytics", analyticsRouter);
app.use("/api/v1/ai-coach", aiCoachRouter);
app.use("/api/v1/learn", learnRouter);

const currentDir = dirname(fileURLToPath(import.meta.url));
const swaggerPath = join(currentDir, "..", "docs", "swagger.yaml");
const swaggerDocument = YAML.parse(readFileSync(swaggerPath, "utf8"));
app.use("/docs", swaggerUi.serve, swaggerUi.setup(swaggerDocument));

app.use((_req, res) => res.status(404).json({ error: "Route not found" }));
app.use(errorHandler);

export { app };
