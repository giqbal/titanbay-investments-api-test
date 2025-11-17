import { describe, it, expect, beforeEach } from "vitest";
import { TestClient } from "./helpers/test-client.js";
import { clearDatabase, createTestFund } from "./helpers/fixtures.js";

describe("Funds API", () => {
  const client = new TestClient();

  beforeEach(async () => {
    await clearDatabase();
  });

  describe("GET /funds", () => {
    it("should return empty array when no funds exist", async () => {
      const response = await client.get("/funds");
      expect(response.status).toBe(200);
      expect(response.body).toEqual([]);
    });

    it("should return all funds", async () => {
      await createTestFund({ name: "Fund A" });
      await createTestFund({ name: "Fund B" });

      const response = await client.get("/funds");
      expect(response.status).toBe(200);
      expect(response.body).toHaveLength(2);
      expect(response.body[0]?.name).toBe("Fund A");
      expect(response.body[1]?.name).toBe("Fund B");
    });
  });

  describe("POST /funds", () => {
    it("should create a new fund", async () => {
      const fundData = {
        name: "New Fund",
        vintage_year: 2024,
        target_size_usd: 50000000.0,
        status: "Fundraising",
      };

      const response = await client.post("/funds", fundData);
      expect(response.status).toBe(201);
      expect(response.body.name).toBe("New Fund");
      expect(response.body.id).toBeDefined();
      expect(response.body.created_at).toBeDefined();
    });

    it("should reject invalid fund data", async () => {
      const invalidData = {
        name: "",
        vintage_year: "invalid",
        target_size_usd: "not-a-number",
      };

      const response = await client.post("/funds", invalidData);
      expect(response.status).toBe(400);
      expect(response.body.status).toBe("error");
    });

    it("should use default status if not provided", async () => {
      const fundData = {
        name: "Default Status Fund",
        vintage_year: 2024,
        target_size_usd: 10000000.0,
      };

      const response = await client.post("/funds", fundData);
      expect(response.status).toBe(201);
      expect(response.body.status).toBe("Fundraising");
    });
  });

  describe("GET /funds/:id", () => {
    it("should return a specific fund", async () => {
      const fund = await createTestFund({ name: "Specific Fund" });

      const response = await client.get(`/funds/${fund.id}`);
      expect(response.status).toBe(200);
      expect(response.body.id).toBe(fund.id);
      expect(response.body.name).toBe("Specific Fund");
    });

    it("should return 404 for non-existent fund", async () => {
      const response = await client.get(
        "/funds/00000000-0000-0000-0000-000000000000",
      );
      expect(response.status).toBe(404);
      expect(response.body.status).toBe("error");
    });
  });

  describe("PUT /funds", () => {
    it("should update an existing fund", async () => {
      const fund = await createTestFund({ name: "Original Name" });

      const updateData = {
        id: fund.id,
        name: "Updated Name",
        target_size_usd: 75000000.0,
      };

      const response = await client.put("/funds", updateData);
      expect(response.status).toBe(200);
      expect(response.body.name).toBe("Updated Name");
      expect(response.body.target_size_usd).toBe(75000000);
    });

    it("should return 404 when updating non-existent fund", async () => {
      const updateData = {
        id: "00000000-0000-0000-0000-000000000000",
        name: "Non-existent",
      };

      const response = await client.put("/funds", updateData);
      expect(response.status).toBe(404);
      expect(response.body.status).toBe("error");
    });

    it("should return 400 when id is missing", async () => {
      const updateData = {
        name: "No ID",
      };

      const response = await client.put("/funds", updateData);
      expect(response.status).toBe(400);
      expect(response.body.status).toBe("error");
    });
  });
});
