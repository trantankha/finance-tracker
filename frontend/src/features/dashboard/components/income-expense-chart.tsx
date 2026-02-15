"use client";

import { Bar, BarChart, ResponsiveContainer, XAxis, Tooltip } from "recharts";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { useAnalytics } from "@/features/dashboard/api/use-analytics";
import { Skeleton } from "@/components/ui/skeleton";

export function IncomeExpenseChart() {
    const { data, isLoading } = useAnalytics();

    if (isLoading) {
        return (
            <Card className="col-span-4">
                <CardHeader>
                    <Skeleton className="h-6 w-48 mb-2" />
                    <Skeleton className="h-4 w-64" />
                </CardHeader>
                <CardContent className="pl-2">
                    <Skeleton className="h-[350px] w-full rounded-xl" />
                </CardContent>
            </Card>
        );
    }

    const chartData = data?.monthly_trend.map(item => ({
        name: item.month,
        income: item.income,
        expense: item.expense
    })) || [];

    return (
        <Card className="col-span-4">
            <CardHeader>
                <CardTitle>Income vs. Expense Trend</CardTitle>
                <CardDescription>
                    Comparing your monthly income and expenses.
                </CardDescription>
            </CardHeader>
            <CardContent className="pl-2">
                <ResponsiveContainer width="100%" height={350}>
                    <BarChart data={chartData}>
                        <XAxis
                            dataKey="name"
                            stroke="#888888"
                            fontSize={12}
                            tickLine={false}
                            axisLine={false}
                        />
                        <Tooltip
                            cursor={{ fill: 'transparent' }}
                            contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                        />
                        <Bar
                            dataKey="income"
                            fill="currentColor"
                            radius={[4, 4, 0, 0]}
                            className="fill-blue-600 dark:fill-blue-500"
                            barSize={20}
                        />
                        <Bar
                            dataKey="expense"
                            fill="currentColor"
                            radius={[4, 4, 0, 0]}
                            className="fill-gray-200 dark:fill-gray-800"
                            barSize={20}
                        />
                    </BarChart>
                </ResponsiveContainer>
                <div className="flex items-center justify-end gap-4 text-xs text-muted-foreground mt-4">
                    <div className="flex items-center gap-2">
                        <div className="h-3 w-3 rounded-full bg-blue-600"></div> Income
                    </div>
                    <div className="flex items-center gap-2">
                        <div className="h-3 w-3 rounded-full bg-gray-200 dark:bg-gray-800"></div> Expense
                    </div>
                </div>
            </CardContent>
        </Card>
    );
}
