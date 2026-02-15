"use client";

import { ArrowUpRight, ArrowDownLeft, Wallet } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useAnalytics } from "@/features/dashboard/api/use-analytics";
import { Skeleton } from "@/components/ui/skeleton";

export function StatsCards() {
    const { data, isLoading } = useAnalytics();

    if (isLoading) {
        return (
            <div className="grid gap-4 md:grid-cols-3">
                {Array.from({ length: 3 }).map((_, i) => (
                    <Card key={i}>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <Skeleton className="h-10 w-10 rounded-lg" />
                            <Skeleton className="h-4 w-24" />
                        </CardHeader>
                        <CardContent>
                            <Skeleton className="h-8 w-32 mb-2" />
                            <Skeleton className="h-4 w-20" />
                        </CardContent>
                    </Card>
                ))}
            </div>
        );
    }

    const { summary } = data || { summary: { total_income: 0, total_expenses: 0, balance: 0 } };

    return (
        <div className="grid gap-4 md:grid-cols-3">
            <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <div className="h-10 w-10 flex items-center justify-center rounded-lg bg-blue-100 text-blue-600 dark:bg-blue-900/20 dark:text-blue-400">
                        <Wallet className="h-5 w-5" />
                    </div>
                    <CardTitle className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Total Balance</CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="text-3xl font-bold truncate">${summary.balance.toFixed(2)}</div>
                    <div className="mt-2 flex items-center text-xs">
                        <span className="text-muted-foreground">Current balance</span>
                    </div>
                </CardContent>
            </Card>

            <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <div className="h-10 w-10 flex items-center justify-center rounded-lg bg-green-100 text-green-600 dark:bg-green-900/20 dark:text-green-400">
                        <ArrowDownLeft className="h-5 w-5" />
                    </div>
                    <CardTitle className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Total Income</CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="text-3xl font-bold truncate text-green-600">+${summary.total_income.toFixed(2)}</div>
                    <div className="mt-2 flex items-center text-xs">
                        <span className="text-muted-foreground">All time income</span>
                    </div>
                </CardContent>
            </Card>

            <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <div className="h-10 w-10 flex items-center justify-center rounded-lg bg-red-100 text-red-600 dark:bg-red-900/20 dark:text-red-400">
                        <ArrowUpRight className="h-5 w-5" />
                    </div>
                    <CardTitle className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Total Expenses</CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="text-3xl font-bold truncate text-red-600">-${summary.total_expenses.toFixed(2)}</div>
                    <div className="mt-2 flex items-center text-xs">
                        <span className="text-muted-foreground">All time expenses</span>
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}
