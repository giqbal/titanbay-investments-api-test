import { db } from "../../db/index.js";
import { funds, investors, investments } from "../../db/schema.js";
import type { Fund, Investor, Investment } from "../../db/schema.js";

export async function clearDatabase() {
  await db.delete(investments);
  await db.delete(investors);
  await db.delete(funds);
}

export async function createTestFund(
  overrides?: Partial<typeof funds.$inferInsert>,
): Promise<Fund> {
  const [fund] = await db
    .insert(funds)
    .values({
      name: "Test Fund I",
      vintage_year: 2024,
      target_size_usd: 100000000.0,
      status: "Fundraising",
      ...overrides,
    })
    .returning();

  return fund!;
}

export async function createTestInvestor(
  overrides?: Partial<typeof investors.$inferInsert>,
): Promise<Investor> {
  const [investor] = await db
    .insert(investors)
    .values({
      name: "John Doe",
      investor_type: "Individual",
      email: `test-${Date.now()}@example.com`,
      ...overrides,
    })
    .returning();

  return investor!;
}

export async function createTestInvestment(
  fundId: string,
  investorId: string,
  overrides?: Partial<typeof investments.$inferInsert>,
): Promise<Investment> {
  const [investment] = await db
    .insert(investments)
    .values({
      fund_id: fundId,
      investor_id: investorId,
      amount_usd: 1000000.0,
      investment_date: new Date().toISOString(),
      ...overrides,
    })
    .returning();

  return investment!;
}
