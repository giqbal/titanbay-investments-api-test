import { createServer, createConfig, Documentation } from "express-zod-api";
import { config } from "./config.js";
import { routing } from "./routing.js";
import swaggerUi from "swagger-ui-express";

const serverConfig = createConfig({
  http: {
    listen: config.port,
  },
  cors: true,
  logger: {
    level: config.nodeEnv === "development" ? "debug" : "info",
    color: true,
  },
  beforeRouting: ({ app }) => {
    // Create OpenAPI documentation
    const documentation = new Documentation({
      routing,
      config: serverConfig,
      version: "1.0.0",
      title: "Titanbay Private Markets API",
      serverUrl: `http://localhost:${config.port}`,
      composition: "components",
      tags: {
        funds: "Fund management endpoints",
        investors: "Investor management endpoints",
        investments: "Investment management endpoints",
      },
    });

    const openApiSpec = documentation.getSpecAsJson();
    const parsedSpec =
      typeof openApiSpec === "string" ? JSON.parse(openApiSpec) : openApiSpec;

    // Serve Swagger UI at /docs
    app.use("/docs", swaggerUi.serve);
    app.get("/docs", swaggerUi.setup(parsedSpec));

    // Serve raw OpenAPI spec at /openapi.json
    app.get("/openapi.json", (_req, res) => {
      res.json(parsedSpec);
    });
  },
});

createServer(serverConfig, routing);

console.log(`🚀 Titanbay Private Markets API running on port ${config.port}`);
console.log(`📊 Environment: ${config.nodeEnv}`);
console.log(`🔗 API available at http://localhost:${config.port}`);
console.log(`📖 API documentation at http://localhost:${config.port}/docs`);
