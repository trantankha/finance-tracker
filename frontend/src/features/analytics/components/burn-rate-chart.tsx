"use client";

import {
    LineChart,
    Line,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer,
} from "recharts";
import { useTheme } from "next-themes";

interface BurnRateChartProps {
    data: { day: number; spend: number }[];
    variableName?: string;
}

export function BurnRateChart({ data }: BurnRateChartProps) {
    const { theme } = useTheme();
    const isDark = theme === "dark";

    // Calculate simple projection or safe line
    // For now, let's just plot the cumulative spend
    // We could add a "linear projection" based on budget if we had it, 
    // but let's stick to the raw data first.

    if (!data || data.length === 0) {
        return (
            <div className="flex h-[300px] items-center justify-center text-muted-foreground">
                No spending data for this month.
            </div>
        );
    }

    return (
        <ResponsiveContainer width="100%" height={350}>
            <LineChart
                data={data}
                margin={{
                    top: 20,
                    right: 30,
                    left: 20,
                    bottom: 10,
                }}
            >
                <CartesianGrid strokeDasharray="3 3" stroke={isDark ? "#334155" : "#e2e8f0"} />
                <XAxis
                    dataKey="day"
                    stroke={isDark ? "#94a3b8" : "#64748b"}
                    tickFormatter={(val) => `Day ${val}`}
                />
                <YAxis
                    stroke={isDark ? "#94a3b8" : "#64748b"}
                    tickFormatter={(val) => `$${val}`}
                />
                <Tooltip
                    contentStyle={{
                        backgroundColor: isDark ? "#1e293b" : "#ffffff",
                        borderColor: isDark ? "#334155" : "#e2e8f0",
                        color: isDark ? "#f1f5f9" : "#0f172a",
                    }}
                    formatter={(value: number | undefined) => [`$${value?.toFixed(2) || 0}`, "Cumulative Spend"]}
                    labelFormatter={(label) => `Day ${label}`}
                />
                <Line
                    type="monotone"
                    dataKey="spend"
                    stroke="#f43f5e"
                    strokeWidth={3}
                    dot={{ r: 4, fill: "#f43f5e" }}
                    activeDot={{ r: 6 }}
                />
            </LineChart>
        </ResponsiveContainer>
    );
}
