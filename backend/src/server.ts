import { env } from "./config/env";
import { logger } from "./config/logger";
import { prisma } from "./config/prisma";
import { createApp } from "./app";

const app = createApp();

const server = app.listen(env.PORT, () => {
  logger.info({ port: env.PORT }, "SupportOps API listening");
});

const shutdown = async () => {
  logger.info("Shutting down SupportOps API");
  server.close(async () => {
    await prisma.$disconnect();
    process.exit(0);
  });
};

process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);
