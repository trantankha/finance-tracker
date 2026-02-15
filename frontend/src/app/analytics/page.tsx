"use client";

import { useAnalyticsSummary, useBurnRate, useCashFlow, useFinancialTrends } from "@/features/analytics/api/use-analytics";
import { CashFlowSankey } from "@/features/analytics/components/cash-flow-sankey";
import { BurnRateChart } from "@/features/analytics/components/burn-rate-chart";
import { TrendCard } from "@/features/analytics/components/trend-card";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Loader2 } from "lucide-react";
import { format } from "date-fns";

import DashboardLayout from "@/features/dashboard/layouts/dashboard-layout";

export default function AnalyticsPage() {
    const { data: summaryData, isLoading: isSummaryLoading } = useAnalyticsSummary();
    const { data: cashFlowData, isLoading: isCashFlowLoading } = useCashFlow();
    const { data: burnRateData, isLoading: isBurnRateLoading } = useBurnRate();
    const { data: trendsData, isLoading: isTrendsLoading } = useFinancialTrends();

    const isLoading = isSummaryLoading || isCashFlowLoading || isBurnRateLoading || isTrendsLoading;

    if (isLoading) {
        return (
            <DashboardLayout>
                <div className="flex h-screen items-center justify-center">
                    <Loader2 className="h-8 w-8 animate-spin text-primary" />
                </div>
            </DashboardLayout>
        );
    }

    // Prepare Trend Cards
    // 1. Total Expenses Trend (needs to prevent error if not enough data)
    // For now, let's show the top 3 category movers from trendsData
    const topIncreasing = trendsData?.filter(t => t.percent_change > 0).slice(0, 1)[0];
    const topDecreasing = trendsData?.filter(t => t.percent_change < 0).sort((a, b) => a.percent_change - b.percent_change).slice(0, 1)[0];

    // We also want a general "Burn Rate" status or "Safe to Spend"
    // Let's use the summary data for a "Net Savings" card
    const savingsRate = summaryData?.summary.total_income ?
        ((summaryData.summary.balance / summaryData.summary.total_income) * 100).toFixed(1) : "0";

    return (
        <DashboardLayout>
            <div className="flex flex-col gap-6">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">Financial Analytics</h1>
                    <p className="text-muted-foreground">
                        Deep dive into your spending habits and financial health.
                    </p>
                </div>

                {/* Top Row: Key Metrics & Trends */}
                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">Net Savings</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold text-green-600">
                                {new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(summaryData?.summary.balance || 0)}
                            </div>
                            <p className="text-xs text-muted-foreground">
                                {savingsRate}% of income
                            </p>
                        </CardContent>
                    </Card>

                    {topIncreasing && (
                        <TrendCard
                            title={`Spending Spike: ${topIncreasing.category}`}
                            currentAmount={topIncreasing.current}
                            previousAmount={topIncreasing.previous}
                            percentChange={topIncreasing.percent_change}
                            positiveIsGood={false}
                            description="vs last month"
                        />
                    )}

                    {topDecreasing && (
                        <TrendCard
                            title={`Reduced Spending: ${topDecreasing.category}`}
                            currentAmount={topDecreasing.current}
                            previousAmount={topDecreasing.previous}
                            percentChange={topDecreasing.percent_change}
                            positiveIsGood={true}
                            description="vs last month"
                        />
                    )}
                </div>

                {/* Middle Row: Burn Rate & Cash Flow */}
                <div className="grid gap-4 md:grid-cols-1 lg:grid-cols-7">
                    {/* Burn Rate Chart - Takes up 3 columns */}
                    <Card className="col-span-3">
                        <CardHeader>
                            <CardTitle>Monthly Burn Rate</CardTitle>
                            <CardDescription>
                                Cumulative daily spending for {format(new Date(), "MMMM yyyy")}
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="pl-2">
                            <BurnRateChart data={burnRateData || []} />
                        </CardContent>
                    </Card>

                    {/* Cash Flow Sankey - Takes up 4 columns */}
                    <Card className="col-span-4">
                        <CardHeader>
                            <CardTitle>Cash Flow</CardTitle>
                            <CardDescription>
                                Trace where your money comes from and where it goes.
                            </CardDescription>
                        </CardHeader>
                        <CardContent>
                            <CashFlowSankey data={cashFlowData || { nodes: [], links: [] }} />
                        </CardContent>
                    </Card>
                </div>
            </div>
        </DashboardLayout>
    );
}
