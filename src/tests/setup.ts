// Load environment variables FIRST, before any other imports
import "dotenv/config";

import { beforeAll, afterAll } from "vitest";

beforeAll(async () => {
  console.log(
    "Test environment initialized with database URL:",
    process.env.DATABASE_URL,
  );
});

afterAll(async () => {
  console.log("Test environment cleanup completed");
});
