import { z } from "zod";
import { EndpointsFactory } from "express-zod-api";
import { db } from "../db/index.js";
import {
  investments,
  funds,
  investors,
  selectInvestmentSchema,
  insertInvestmentSchema,
} from "../db/schema.js";
import { eq, sum } from "drizzle-orm";
import {
  customResultHandler,
  createdResultHandler,
} from "../result-handler.js";
import createHttpError from "http-errors";

const endpointsFactory = new EndpointsFactory(customResultHandler);
const createdEndpointsFactory = new EndpointsFactory(createdResultHandler);

// GET /funds/:fund_id/investments - List all investments for a fund
export const listInvestmentsEndpoint = endpointsFactory.build({
  method: "get",
  tag: "investments",
  shortDescription: "List all investments for a fund",
  input: z.object({
    fund_id: z.uuid().describe("Fund ID"),
  }),
  output: z.array(selectInvestmentSchema) as any,
  handler: async ({ input }) => {
    // Verify fund exists
    const fund = await db
      .select()
      .from(funds)
      .where(eq(funds.id, input.fund_id))
      .limit(1);

    if (!fund[0]) {
      throw createHttpError(404, "Fund not found");
    }

    const fundInvestments = await db
      .select()
      .from(investments)
      .where(eq(investments.fund_id, input.fund_id));

    return fundInvestments;
  },
});

// POST /funds/:fund_id/investments - Create new investment for a fund
export const createInvestmentEndpoint = createdEndpointsFactory.build({
  method: "post",
  tag: "investments",
  shortDescription: "Create a new investment for a fund",
  input: insertInvestmentSchema
    .omit({ created_at: true, id: true, fund_id: true })
    .extend({
      fund_id: z.string().uuid(),
    }),
  output: selectInvestmentSchema,
  handler: async ({ input }) => {
    // Verify fund exists
    const fund = await db
      .select()
      .from(funds)
      .where(eq(funds.id, input.fund_id))
      .limit(1);

    if (!fund[0]) {
      throw createHttpError(404, "Fund not found");
    }

    // Verify investor exists
    const investor = await db
      .select()
      .from(investors)
      .where(eq(investors.id, input.investor_id))
      .limit(1);

    if (!investor[0]) {
      throw createHttpError(400, "Investor not found");
    }

    // Validate investment amount doesn't exceed fund target size
    if (input.amount_usd > fund[0].target_size_usd) {
      throw createHttpError(
        400,
        `Investment amount ($${input.amount_usd.toLocaleString()}) exceeds fund target size ($${fund[0].target_size_usd.toLocaleString()})`,
      );
    }

    // Validate total investments don't exceed fund target size
    const existingInvestmentsResult = await db
      .select({ total: sum(investments.amount_usd) })
      .from(investments)
      .where(eq(investments.fund_id, input.fund_id));

    const totalExisting = Number(existingInvestmentsResult[0]?.total ?? 0);
    const totalAfterInvestment = totalExisting + input.amount_usd;

    if (totalAfterInvestment > fund[0].target_size_usd) {
      throw createHttpError(
        400,
        `Total investments ($${totalAfterInvestment.toLocaleString()}) would exceed fund target size ($${fund[0].target_size_usd.toLocaleString()}). Current total: $${totalExisting.toLocaleString()}, Remaining: $${(fund[0].target_size_usd - totalExisting).toLocaleString()}`,
      );
    }

    const [newInvestment] = await db
      .insert(investments)
      .values({
        investor_id: input.investor_id,
        fund_id: input.fund_id,
        amount_usd: input.amount_usd,
        investment_date: input.investment_date,
      })
      .returning();

    if (!newInvestment) {
      throw createHttpError(500, "Failed to create investment");
    }

    return newInvestment;
  },
});
