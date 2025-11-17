import { describe, it, expect, beforeEach } from 'vitest';
import { TestClient } from './helpers/test-client.js';
import { clearDatabase, createTestInvestor } from './helpers/fixtures.js';

describe('Investors API', () => {
  const client = new TestClient();

  beforeEach(async () => {
    await clearDatabase();
  });

  describe('GET /investors', () => {
    it('should return empty array when no investors exist', async () => {
      const response = await client.get('/investors');
      expect(response.status).toBe(200);
      expect(response.body).toEqual([]);
    });

    it('should return all investors', async () => {
      await createTestInvestor({ name: 'Investor A', email: 'investora@example.com' });
      await createTestInvestor({ name: 'Investor B', email: 'investorb@example.com' });

      const response = await client.get('/investors');
      expect(response.status).toBe(200);
      expect(response.body).toHaveLength(2);
      expect(response.body[0]?.name).toBe('Investor A');
      expect(response.body[1]?.name).toBe('Investor B');
    });
  });

  describe('POST /investors', () => {
    it('should create a new investor', async () => {
      const investorData = {
        name: 'Jane Smith',
        investor_type: 'Institution',
        email: 'jane.smith@example.com',
      };

      const response = await client.post('/investors', investorData);
      expect(response.status).toBe(201);
      expect(response.body.name).toBe('Jane Smith');
      expect(response.body.investor_type).toBe('Institution');
      expect(response.body.email).toBe('jane.smith@example.com');
      expect(response.body.id).toBeDefined();
      expect(response.body.created_at).toBeDefined();
    });

    it('should reject invalid investor type', async () => {
      const invalidData = {
        name: 'Invalid Investor',
        investor_type: 'InvalidType',
        email: 'invalid@example.com',
      };

      const response = await client.post('/investors', invalidData);
      expect(response.status).toBe(400);
      expect(response.body.status).toBe('error');
    });

    it('should reject invalid email format', async () => {
      const invalidData = {
        name: 'Invalid Email Investor',
        investor_type: 'Individual',
        email: 'not-an-email',
      };

      const response = await client.post('/investors', invalidData);
      expect(response.status).toBe(400);
      expect(response.body.status).toBe('error');
    });

    it('should accept all valid investor types', async () => {
      const types = ['Individual', 'Institution', 'Family Office'];

      for (const investorType of types) {
        const investorData = {
          name: `${investorType} Investor`,
          investor_type: investorType,
          email: `${investorType.toLowerCase().replace(' ', '')}@example.com`,
        };

        const response = await client.post('/investors', investorData);
        expect(response.status).toBe(201);
        expect(response.body.investor_type).toBe(investorType);
      }
    });
  });
});
