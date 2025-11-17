import { z } from "zod";
import { EndpointsFactory } from "express-zod-api";
import { db } from "../db/index.js";
import {
  investors,
  insertInvestorSchema,
  selectInvestorSchema,
} from "../db/schema.js";
import {
  customResultHandler,
  createdResultHandler,
} from "../result-handler.js";
import createHttpError from "http-errors";

const endpointsFactory = new EndpointsFactory(customResultHandler);
const createdEndpointsFactory = new EndpointsFactory(createdResultHandler);

// GET /investors - List all investors
export const listInvestorsEndpoint = endpointsFactory.build({
  method: "get",
  tag: "investors",
  shortDescription: "List all investors",
  input: z.object({}),
  output: z.array(selectInvestorSchema) as any,
  handler: async () => {
    const allInvestors = await db.select().from(investors);
    return allInvestors;
  },
});

// POST /investors - Create new investor
export const createInvestorEndpoint = createdEndpointsFactory.build({
  method: "post",
  tag: "investors",
  shortDescription: "Create a new investor",
  input: insertInvestorSchema.omit({ created_at: true }),
  output: selectInvestorSchema,
  handler: async ({ input }) => {
    const [newInvestor] = await db
      .insert(investors)
      .values({
        name: input.name,
        investor_type: input.investor_type,
        email: input.email,
      })
      .returning();

    if (!newInvestor) {
      throw createHttpError(500, "Failed to create investor");
    }

    return newInvestor;
  },
});
