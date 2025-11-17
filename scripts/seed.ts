import { config } from "dotenv";
import { drizzle } from "drizzle-orm/node-postgres";
import * as schema from "../src/db/schema.js";

// Load environment variables
config();

const db = drizzle(process.env.DATABASE_URL!);

async function main() {
  console.log("🌱 Seeding database...");

  // Clear existing data
  console.log("🗑️  Clearing existing data...");
  await db.delete(schema.investments);
  await db.delete(schema.investors);
  await db.delete(schema.funds);

  console.log("📊 Creating funds...");
  const fundNames = [
    "Tech Growth Fund",
    "Healthcare Ventures",
    "Green Energy Capital Partners",
    "Real Estate Investment Fund",
    "Biotech Innovation Ventures",
    "FinTech Capital Partners",
    "Consumer Growth Fund",
    "Enterprise Software Ventures",
    "Infrastructure Investment Fund",
    "Digital Transformation Capital",
  ];

  const fundStatuses = ["Fundraising", "Investing", "Closed"] as const;
  const createdFunds = [];

  for (const name of fundNames) {
    const [fund] = await db
      .insert(schema.funds)
      .values({
        name,
        vintage_year: 2020 + Math.floor(Math.random() * 5),
        target_size_usd: 50_000_000 + Math.floor(Math.random() * 450_000_000),
        status: fundStatuses[Math.floor(Math.random() * fundStatuses.length)]!,
      })
      .returning();
    createdFunds.push(fund);
  }

  console.log(`✅ Created ${createdFunds.length} funds`);

  console.log("👥 Creating investors...");
  const investorTypes = ["Individual", "Institution", "Family Office"] as const;
  const createdInvestors = [];

  for (let i = 0; i < 50; i++) {
    const [investor] = await db
      .insert(schema.investors)
      .values({
        name: `Investor ${i + 1}`,
        email: `investor${i + 1}@example.com`,
        investor_type:
          investorTypes[Math.floor(Math.random() * investorTypes.length)]!,
      })
      .returning();
    createdInvestors.push(investor);
  }

  console.log(`✅ Created ${createdInvestors.length} investors`);

  console.log("💰 Creating investments...");
  let investmentCount = 0;

  for (let i = 0; i < 120; i++) {
    const randomFund =
      createdFunds[Math.floor(Math.random() * createdFunds.length)];
    const randomInvestor =
      createdInvestors[Math.floor(Math.random() * createdInvestors.length)];

    if (randomFund && randomInvestor) {
      await db.insert(schema.investments).values({
        fund_id: randomFund.id,
        investor_id: randomInvestor.id,
        amount_usd: 500_000 + Math.floor(Math.random() * 49_500_000),
        investment_date: new Date(
          2023,
          Math.floor(Math.random() * 12),
          Math.floor(Math.random() * 28) + 1,
        )
          .toISOString()
          .split("T")[0]!,
      });
      investmentCount++;
    }
  }

  console.log(`✅ Created ${investmentCount} investments`);
  console.log("✅ Database seeded successfully!");
  process.exit(0);
}

main().catch((error) => {
  console.error("❌ Error seeding database:", error);
  process.exit(1);
});
