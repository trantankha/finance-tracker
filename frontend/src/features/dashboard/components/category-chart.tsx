"use client";

import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from "recharts";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useAnalytics } from "@/features/dashboard/api/use-analytics";
import { Skeleton } from "@/components/ui/skeleton";

export function CategoryChart() {
    const { data, isLoading } = useAnalytics();

    if (isLoading) {
        return (
            <Card className="col-span-3">
                <CardHeader>
                    <Skeleton className="h-6 w-40" />
                </CardHeader>
                <CardContent>
                    <Skeleton className="h-[250px] w-full rounded-full" />
                    <div className="mt-8 space-y-3">
                        <Skeleton className="h-4 w-full" />
                        <Skeleton className="h-4 w-full" />
                        <Skeleton className="h-4 w-full" />
                    </div>
                </CardContent>
            </Card>
        );
    }

    const { category_breakdown = [], summary } = data || {};
    const totalSpent = summary?.total_expenses || 0;

    const chartData = category_breakdown.map(item => ({
        name: item.category_name,
        value: item.amount,
        color: item.color || "#cbd5e1" // Default color if none
    }));

    // If no data, show placeholder or empty state
    if (chartData.length === 0) {
        return (
            <Card className="col-span-3">
                <CardHeader>
                    <CardTitle>Spending Category</CardTitle>
                </CardHeader>
                <CardContent className="h-[300px] flex items-center justify-center text-muted-foreground">
                    No expense data available.
                </CardContent>
            </Card>
        );
    }

    return (
        <Card className="col-span-3">
            <CardHeader>
                <CardTitle>Spending Category</CardTitle>
            </CardHeader>
            <CardContent>
                <div className="relative h-[250px] w-full">
                    <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                            <Pie
                                data={chartData}
                                cx="50%"
                                cy="50%"
                                innerRadius={60}
                                outerRadius={80}
                                paddingAngle={5}
                                dataKey="value"
                            >
                                {chartData.map((entry, index) => (
                                    <Cell key={`cell-${index}`} fill={entry.color} stroke="none" />
                                ))}
                            </Pie>
                            <Tooltip />
                        </PieChart>
                    </ResponsiveContainer>
                    <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-center pointer-events-none">
                        <div className="text-2xl font-bold">${totalSpent.toLocaleString(undefined, { minimumFractionDigits: 0, maximumFractionDigits: 0 })}</div>
                        <div className="text-xs text-muted-foreground uppercase">Total Spent</div>
                    </div>
                </div>

                <div className="mt-8 space-y-3">
                    {chartData.map((item) => (
                        <div key={item.name} className="flex items-center justify-between text-sm">
                            <div className="flex items-center gap-2">
                                <div className="h-3 w-3 rounded-full" style={{ backgroundColor: item.color }} />
                                <span className="text-muted-foreground">{item.name}</span>
                            </div>
                            <span className="font-medium">{totalSpent > 0 ? Math.round((item.value / totalSpent) * 100) : 0}%</span>
                        </div>
                    ))}
                </div>
            </CardContent>
        </Card>
    );
}
