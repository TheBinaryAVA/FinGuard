import { app } from "./app.js";
import { connectDatabase } from "./config/db.js";
import { env } from "./config/env.js";
import { logger } from "./config/logger.js";

async function start() {
  await connectDatabase();
  app.listen(env.PORT, () => logger.info({ port: env.PORT }, "BudgetBuddy server listening"));
}

start().catch((error) => {
  logger.fatal({ error }, "Server startup failed");
  process.exit(1);
});
