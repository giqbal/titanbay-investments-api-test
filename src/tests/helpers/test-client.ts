import express from "express";
import type { Express } from "express";
import { createConfig, attachRouting } from "express-zod-api";
import { routing } from "../../routing.js";

export class TestClient {
  private app: Express;

  constructor() {
    this.app = express();

    // Add JSON body parser middleware
    this.app.use(express.json());

    const config = createConfig({
      app: this.app,
      cors: true,
      logger: {
        level: "silent", // Silence logs during tests
        color: false,
      },
    });

    const { notFoundHandler } = attachRouting(config, routing);
    this.app.use(notFoundHandler);
  }

  async get(path: string) {
    const request = await import("supertest");
    return request.default(this.app).get(path);
  }

  async post(path: string, data?: string | object) {
    const request = await import("supertest");
    return request.default(this.app).post(path).send(data);
  }

  async put(path: string, data?: string | object) {
    const request = await import("supertest");
    return request.default(this.app).put(path).send(data);
  }

  async delete(path: string) {
    const request = await import("supertest");
    return request.default(this.app).delete(path);
  }
}
