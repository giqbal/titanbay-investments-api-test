import {
  date,
  pgTable,
  uuid,
  varchar,
  timestamp,
  doublePrecision,
  integer,
  pgEnum,
} from "drizzle-orm/pg-core";
import {
  createInsertSchema,
  createSelectSchema,
  createUpdateSchema,
} from "drizzle-zod";
import { z } from "zod";

// Enums
export const fundStatusEnum = pgEnum("fund_status", [
  "Fundraising",
  "Investing",
  "Closed",
]);
export const investorTypeEnum = pgEnum("investor_type", [
  "Individual",
  "Institution",
  "Family Office",
]);

// Tables
export const funds = pgTable("funds", {
  id: uuid("id").primaryKey().defaultRandom(),
  name: varchar("name", { length: 255 }).notNull(),
  vintage_year: integer("vintage_year").notNull(),
  target_size_usd: doublePrecision("target_size_usd").notNull(),
  status: fundStatusEnum("status").notNull().default("Fundraising"),
  created_at: timestamp("created_at").notNull().defaultNow(),
});

export const investors = pgTable("investors", {
  id: uuid("id").primaryKey().defaultRandom(),
  name: varchar("name", { length: 255 }).notNull(),
  investor_type: investorTypeEnum("investor_type").notNull(),
  email: varchar("email", { length: 255 }).notNull().unique(),
  created_at: timestamp("created_at").notNull().defaultNow(),
});

export const investments = pgTable("investments", {
  id: uuid("id").primaryKey().defaultRandom(),
  investor_id: uuid("investor_id")
    .notNull()
    .references(() => investors.id, { onDelete: "cascade" }),
  fund_id: uuid("fund_id")
    .notNull()
    .references(() => funds.id, { onDelete: "cascade" }),
  amount_usd: doublePrecision("amount_usd").notNull(),
  investment_date: date("investment_date").notNull(),
  created_at: timestamp("created_at").notNull().defaultNow(),
});

// Helper to format USD amounts to 2 decimal places
const formatUSD = (value: number) => parseFloat(value.toFixed(2));

// Zod schemas using drizzle-zod
export const insertFundSchema = createInsertSchema(funds);

export const selectFundSchema = createSelectSchema(funds).extend({
  target_size_usd: z.number().transform(formatUSD),
});

export const updateFundSchema = createUpdateSchema(funds);

export const insertInvestorSchema = createInsertSchema(investors, {
  email: z.email(),
});

export const selectInvestorSchema = createSelectSchema(investors);

export const insertInvestmentSchema = createInsertSchema(investments);

export const selectInvestmentSchema = createSelectSchema(investments).extend({
  amount_usd: z.number().transform(formatUSD),
});

// Types
export type Fund = typeof funds.$inferSelect;
export type NewFund = typeof funds.$inferInsert;
export type Investor = typeof investors.$inferSelect;
export type NewInvestor = typeof investors.$inferInsert;
export type Investment = typeof investments.$inferSelect;
export type NewInvestment = typeof investments.$inferInsert;
