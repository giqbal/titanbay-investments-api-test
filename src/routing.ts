import type { Routing } from "express-zod-api";
import { DependsOnMethod } from "express-zod-api";
import {
  listFundsEndpoint,
  createFundEndpoint,
  updateFundEndpoint,
  getFundEndpoint,
} from "./endpoints/funds.js";
import {
  listInvestorsEndpoint,
  createInvestorEndpoint,
} from "./endpoints/investors.js";
import {
  listInvestmentsEndpoint,
  createInvestmentEndpoint,
} from "./endpoints/investments.js";
import { getFundAnalyticsEndpoint } from "./endpoints/analytics.js";

export const routing: Routing = {
  funds: new DependsOnMethod({
    get: listFundsEndpoint,
    post: createFundEndpoint,
    put: updateFundEndpoint,
  }).nest({
    ":fund_id": new DependsOnMethod({
      get: getFundEndpoint,
    }).nest({
      analytics: new DependsOnMethod({
        get: getFundAnalyticsEndpoint,
      }),
      investments: new DependsOnMethod({
        get: listInvestmentsEndpoint,
        post: createInvestmentEndpoint,
      }),
    }),
  }),
  investors: new DependsOnMethod({
    get: listInvestorsEndpoint,
    post: createInvestorEndpoint,
  }),
};
