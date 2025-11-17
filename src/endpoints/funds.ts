import { z } from "zod";
import { EndpointsFactory } from "express-zod-api";
import { db } from "../db/index.js";
import {
  funds,
  insertFundSchema,
  updateFundSchema,
  selectFundSchema,
} from "../db/schema.js";
import { eq } from "drizzle-orm";
import {
  customResultHandler,
  createdResultHandler,
} from "../result-handler.js";
import createHttpError from "http-errors";

const endpointsFactory = new EndpointsFactory(customResultHandler);
const createdEndpointsFactory = new EndpointsFactory(createdResultHandler);

// GET /funds - List all funds
export const listFundsEndpoint = endpointsFactory.build({
  method: "get",
  tag: "funds",
  shortDescription: "List all funds",
  input: z.object({}),
  output: z.array(selectFundSchema) as any,
  handler: async () => {
    const allFunds = await db.select().from(funds);
    return allFunds;
  },
});

// POST /funds - Create new fund
export const createFundEndpoint = createdEndpointsFactory.build({
  method: "post",
  tag: "funds",
  shortDescription: "Create a new fund",
  input: insertFundSchema.omit({ id: true, created_at: true }),
  output: selectFundSchema,
  handler: async ({ input }) => {
    const [newFund] = await db
      .insert(funds)
      .values({
        name: input.name,
        vintage_year: input.vintage_year,
        target_size_usd: input.target_size_usd,
        status: input.status || "Fundraising",
      })
      .returning();

    if (!newFund) {
      throw createHttpError(500, "Failed to create fund");
    }

    return newFund;
  },
});

// PUT /funds - Update existing fund
export const updateFundEndpoint = endpointsFactory.build({
  method: "put",
  tag: "funds",
  shortDescription: "Update an existing fund",
  input: updateFundSchema.omit({ created_at: true }).required({ id: true }),
  output: selectFundSchema,
  handler: async ({ input }) => {
    const existingFund = await db
      .select()
      .from(funds)
      .where(eq(funds.id, input.id))
      .limit(1);

    if (!existingFund[0]) {
      throw createHttpError(404, "Fund not found");
    }

    const updateData: Record<string, unknown> = {};
    if (input.name !== undefined) updateData.name = input.name;
    if (input.vintage_year !== undefined)
      updateData.vintage_year = input.vintage_year;
    if (input.target_size_usd !== undefined)
      updateData.target_size_usd = input.target_size_usd;
    if (input.status !== undefined) updateData.status = input.status;

    const [updatedFund] = await db
      .update(funds)
      .set(updateData)
      .where(eq(funds.id, input.id))
      .returning();

    if (!updatedFund) {
      throw createHttpError(500, "Failed to update fund");
    }

    return updatedFund;
  },
});

// GET /funds/:fund_id - Get specific fund by ID
export const getFundEndpoint = endpointsFactory.build({
  method: "get",
  tag: "funds",
  shortDescription: "Get a specific fund by ID",
  input: z.object({
    fund_id: z.uuid().describe("Fund ID"),
  }),
  output: selectFundSchema,
  handler: async ({ input }) => {
    const fund = await db
      .select()
      .from(funds)
      .where(eq(funds.id, input.fund_id))
      .limit(1);

    if (!fund[0]) {
      throw createHttpError(404, "Fund not found");
    }

    return fund[0];
  },
});
