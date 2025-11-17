import { describe, it, expect, beforeEach } from "vitest";
import { TestClient } from "./helpers/test-client.js";
import {
  clearDatabase,
  createTestFund,
  createTestInvestor,
  createTestInvestment,
} from "./helpers/fixtures.js";

describe("Investments API", () => {
  const client = new TestClient();

  beforeEach(async () => {
    await clearDatabase();
  });

  describe("GET /funds/:fund_id/investments", () => {
    it("should return empty array when fund has no investments", async () => {
      const fund = await createTestFund();

      const response = await client.get(`/funds/${fund.id}/investments`);
      expect(response.status).toBe(200);
      expect(response.body).toEqual([]);
    });

    it("should return all investments for a fund", async () => {
      const fund = await createTestFund();
      const investor1 = await createTestInvestor({ email: "inv1@example.com" });
      const investor2 = await createTestInvestor({ email: "inv2@example.com" });

      await createTestInvestment(fund.id, investor1.id, {
        amount_usd: 1000000.0,
      });
      await createTestInvestment(fund.id, investor2.id, {
        amount_usd: 2000000.0,
      });

      const response = await client.get(`/funds/${fund.id}/investments`);
      expect(response.status).toBe(200);
      expect(response.body).toHaveLength(2);
      expect(response.body[0]?.fund_id).toBe(fund.id);
      expect(response.body[1]?.fund_id).toBe(fund.id);
    });

    it("should return 404 for non-existent fund", async () => {
      const response = await client.get(
        "/funds/00000000-0000-0000-0000-000000000000/investments",
      );
      expect(response.status).toBe(404);
      expect(response.body.status).toBe("error");
    });

    it("should only return investments for the specific fund", async () => {
      const fund1 = await createTestFund({ name: "Fund 1" });
      const fund2 = await createTestFund({ name: "Fund 2" });
      const investor = await createTestInvestor();

      await createTestInvestment(fund1.id, investor.id);
      await createTestInvestment(fund2.id, investor.id);

      const response = await client.get(`/funds/${fund1.id}/investments`);
      expect(response.status).toBe(200);
      expect(response.body).toHaveLength(1);
      expect(response.body[0]?.fund_id).toBe(fund1.id);
    });
  });

  describe("POST /funds/:fund_id/investments", () => {
    it("should create a new investment", async () => {
      const fund = await createTestFund();
      const investor = await createTestInvestor();

      const investmentData = {
        investor_id: investor.id,
        amount_usd: 5000000.0,
        investment_date: new Date().toISOString(),
      };

      const response = await client.post(
        `/funds/${fund.id}/investments`,
        investmentData,
      );
      console.log(response.body);
      expect(response.status).toBe(201);
      expect(response.body.fund_id).toBe(fund.id);
      expect(response.body.investor_id).toBe(investor.id);
      expect(response.body.amount_usd).toBe(5000000);
      expect(response.body.id).toBeDefined();
      expect(response.body.created_at).toBeDefined();
    });

    it("should return 404 when fund does not exist", async () => {
      const investor = await createTestInvestor();

      const investmentData = {
        investor_id: investor.id,
        amount_usd: 1000000.0,
        investment_date: new Date().toISOString(),
      };

      const response = await client.post(
        "/funds/00000000-0000-0000-0000-000000000000/investments",
        investmentData,
      );
      expect(response.status).toBe(404);
      expect(response.body.status).toBe("error");
    });

    it("should reject invalid investment data", async () => {
      const fund = await createTestFund();

      const invalidData = {
        investor_id: "not-a-uuid",
        amount_usd: "not-a-number",
        investment_date: "invalid-date",
      };

      const response = await client.post(
        `/funds/${fund.id}/investments`,
        invalidData,
      );
      expect(response.status).toBe(400);
      expect(response.body.status).toBe("error");
    });

    it("should reject missing required fields", async () => {
      const fund = await createTestFund();

      const incompleteData = {
        amount_usd: 1000000.0,
      };

      const response = await client.post(
        `/funds/${fund.id}/investments`,
        incompleteData,
      );
      expect(response.status).toBe(400);
      expect(response.body.status).toBe("error");
    });

    it("should return 400 when investor_id does not exist", async () => {
      const fund = await createTestFund();

      const investmentData = {
        investor_id: "00000000-0000-0000-0000-000000000000",
        amount_usd: 1000000.0,
        investment_date: new Date().toISOString(),
      };

      const response = await client.post(
        `/funds/${fund.id}/investments`,
        investmentData,
      );
      expect(response.status).toBe(400);
      expect(response.body.status).toBe("error");
      expect(response.body.error).toBe("Investor not found");
    });

    it("should reject investment exceeding fund target size", async () => {
      const fund = await createTestFund({ target_size_usd: 10000000.0 }); // $10M target
      const investor = await createTestInvestor();

      const investmentData = {
        investor_id: investor.id,
        amount_usd: 15000000.0, // $15M investment > $10M target
        investment_date: new Date().toISOString(),
      };

      const response = await client.post(
        `/funds/${fund.id}/investments`,
        investmentData,
      );
      expect(response.status).toBe(400);
      expect(response.body.status).toBe("error");
      expect(response.body.error).toContain("exceeds fund target size");
    });

    it("should reject investment when total would exceed fund target size", async () => {
      const fund = await createTestFund({ target_size_usd: 10000000.0 }); // $10M target
      const investor1 = await createTestInvestor({ email: "inv1@example.com" });
      const investor2 = await createTestInvestor({ email: "inv2@example.com" });

      // First investment: $6M
      await createTestInvestment(fund.id, investor1.id, {
        amount_usd: 6000000.0,
      });

      // Second investment: $5M (total would be $11M > $10M target)
      const investmentData = {
        investor_id: investor2.id,
        amount_usd: 5000000.0,
        investment_date: new Date().toISOString(),
      };

      const response = await client.post(
        `/funds/${fund.id}/investments`,
        investmentData,
      );
      expect(response.status).toBe(400);
      expect(response.body.status).toBe("error");
      expect(response.body.error).toContain("would exceed fund target size");
    });

    it("should allow investment exactly at fund target size", async () => {
      const fund = await createTestFund({ target_size_usd: 10000000.0 }); // $10M target
      const investor = await createTestInvestor();

      const investmentData = {
        investor_id: investor.id,
        amount_usd: 10000000.0, // Exactly $10M
        investment_date: new Date().toISOString(),
      };

      const response = await client.post(
        `/funds/${fund.id}/investments`,
        investmentData,
      );
      expect(response.status).toBe(201);
    });

    it("should allow investment when total equals fund target size", async () => {
      const fund = await createTestFund({ target_size_usd: 10000000.0 }); // $10M target
      const investor1 = await createTestInvestor({ email: "inv1@example.com" });
      const investor2 = await createTestInvestor({ email: "inv2@example.com" });

      // First investment: $6M
      await createTestInvestment(fund.id, investor1.id, {
        amount_usd: 6000000.0,
      });

      // Second investment: $4M (total would be exactly $10M)
      const investmentData = {
        investor_id: investor2.id,
        amount_usd: 4000000.0,
        investment_date: new Date().toISOString(),
      };

      const response = await client.post(
        `/funds/${fund.id}/investments`,
        investmentData,
      );
      expect(response.status).toBe(201);
    });
  });
});
