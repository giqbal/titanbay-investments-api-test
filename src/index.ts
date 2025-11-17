import { createServer, createConfig } from "express-zod-api";
import { config } from "./config.js";
import { routing } from "./routing.js";

const serverConfig = createConfig({
  http: {
    listen: config.port,
  },
  cors: true,
  logger: {
    level: config.nodeEnv === "development" ? "debug" : "info",
    color: true,
  },
});

createServer(serverConfig, routing);

console.log(`🚀 Titanbay Investments API running on port ${config.port}`);
console.log(`📊 Environment: ${config.nodeEnv}`);
console.log(`🔗 API available at http://localhost:${config.port}`);
