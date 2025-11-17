import { drizzle } from "drizzle-orm/node-postgres";

// Note: dotenv is loaded by the application entry point or test setup
export const db = drizzle(process.env.DATABASE_URL!);
