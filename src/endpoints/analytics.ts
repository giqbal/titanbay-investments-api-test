import { z } from "zod";
import { EndpointsFactory } from "express-zod-api";
import { db } from "../db/index.js";
import { funds, investments, investors } from "../db/schema.js";
import { eq } from "drizzle-orm";
import { customResultHandler } from "../result-handler.js";
import createHttpError from "http-errors";

const endpointsFactory = new EndpointsFactory(customResultHandler);


function allocateManagementFees(
    _totalFeeAmount: number,
    _investmentsData: Array<{
        investor_id: string;
        investor_name: string;
        amount: number;
    }>
): Array<{
    investor_id: string;
    investor_name: string;
    fee: number;
    percentage: number;
}> {
    return [];
}

const analyticsResponseSchema = z.object({
    fund_id: z.string().uuid(),
    total_raised: z.number(),
    target_size: z.number(),
    utilization_pct: z.number(),
    investor_count: z.number(),
    average_investment: z.number(),
    top_investors: z.array(
        z.object({
            investor_id: z.string().uuid(),
            investor_name: z.string(),
            total_invested: z.number(),
            percentage: z.number(),
            rank: z.number(),
        })
    ),
    by_investor_type: z.record(
        z.string(),
        z.object({
            count: z.number(),
            total: z.number(),
            percentage: z.number(),
        })
    ),
    fee_distribution: z.object({
        total_management_fee: z.number(),
        by_investor: z.array(
            z.object({
                investor_id: z.string().uuid(),
                investor_name: z.string(),
                fee: z.number(),
                percentage_of_total: z.number(),
            })
        ),
    }),
});

// GET /funds/:fund_id/analytics
export const getFundAnalyticsEndpoint = endpointsFactory.build({
    method: "get",
    tag: "analytics",
    shortDescription: "Get analytics for a specific fund",
    input: z.object({
        fund_id: z.string().uuid().describe("Fund ID"),
    }),
    output: analyticsResponseSchema,
    handler: async ({ input }) => {
        // Fetch fund data
        const fundResult = await db
            .select()
            .from(funds)
            .where(eq(funds.id, input.fund_id))
            .limit(1);

        if (!fundResult[0]) {
            throw createHttpError(404, "Fund not found");
        }

        const fund = fundResult[0];

        // Fetch investments for this fund
        const fundInvestments = await db
            .select()
            .from(investments)
            .where(eq(investments.fund_id, input.fund_id));

        const investorsData: Array<{
            investor_id: string;
            investor_name: string;
            amount: number;
            type: string;
        }> = [];

        for (const investment of fundInvestments) {
            const investorResult = await db
                .select()
                .from(investors)
                .where(eq(investors.id, investment.investor_id))
                .limit(1);

            if (investorResult[0]) {
                investorsData.push({
                    investor_id: investorResult[0].id,
                    investor_name: investorResult[0].name,
                    amount: investment.amount_usd,
                    type: investorResult[0].investor_type,
                });
            }
        }

        // Calculate aggregations
        let totalRaised = 0;
        for (let i = 0; i < fundInvestments.length; i++) {
            totalRaised = totalRaised + fundInvestments[i]!.amount_usd;
        }

        const utilizationPct = (totalRaised / fund.target_size_usd) * 100;
        const avgInvestment = totalRaised / fundInvestments.length;



        // Group by investor type
        const byType: Record<
            string,
            { count: number; total: number; percentage: number }
        > = {};

        investorsData.forEach((inv) => {
            const type = inv.type;
            if (!byType[type]) {
                byType[type] = { count: 0, total: 0, percentage: 0 };
            }
            byType[type].count++;
            byType[type].total += inv.amount;
        });

        // Calculate percentages for types
        Object.keys(byType).forEach((type) => {
            byType[type]!.percentage = (byType[type]!.total / totalRaised) * 100;
        });

        // Calculate top investors
        const topInvestors = investorsData
            .sort((a, b) => b.amount - a.amount)
            .slice(0, 5)
            .map((inv, index) => ({
                investor_id: inv.investor_id,
                investor_name: inv.investor_name,
                total_invested: inv.amount,
                percentage: (inv.amount / totalRaised) * 100,
                rank: index + 1,
            }));

        // Calculate fee distribution
        // Assuming 2% management fee on target size
        const totalManagementFee = fund.target_size_usd * 0.02;

        const feeDistribution = allocateManagementFees(
            totalManagementFee,
            investorsData.map((inv) => ({
                investor_id: inv.investor_id,
                investor_name: inv.investor_name,
                amount: inv.amount,
            }))
        );

        return {
            fund_id: fund.id,
            total_raised: totalRaised,
            target_size: fund.target_size_usd,
            utilization_pct: utilizationPct,
            investor_count: fundInvestments.length,
            average_investment: avgInvestment,
            top_investors: topInvestors,
            by_investor_type: byType,
            fee_distribution: {
                total_management_fee: totalManagementFee,
                by_investor: feeDistribution.map((item) => ({
                    investor_id: item.investor_id,
                    investor_name: item.investor_name,
                    fee: item.fee,
                    percentage_of_total: item.percentage,
                })),
            },
        };
    },
});

