"use client";

import { Budget } from "../types";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, Cell } from "recharts";

interface BudgetChartProps {
    budgets: Budget[];
}

export function BudgetChart({ budgets }: BudgetChartProps) {
    if (budgets.length === 0) return null;

    const chartData = budgets.map((budget) => ({
        name: budget.category.name.length > 12
            ? budget.category.name.substring(0, 12) + "…"
            : budget.category.name,
        budgeted: budget.amount,
        actual: budget.spent,
        isOver: budget.spent > budget.amount,
    }));

    return (
        <div className="rounded-2xl border border-slate-200 bg-white p-6">
            <div className="flex items-center justify-between mb-6">
                <h3 className="text-lg font-semibold text-slate-900">Budget vs. Actual</h3>
                <div className="flex items-center gap-4 text-xs">
                    <div className="flex items-center gap-1.5">
                        <div className="h-2.5 w-2.5 rounded-full bg-emerald-500" />
                        <span className="text-slate-500">BUDGETED</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                        <div className="h-2.5 w-2.5 rounded-full bg-slate-400" />
                        <span className="text-slate-500">ACTUAL</span>
                    </div>
                </div>
            </div>
            <div className="h-[280px]">
                <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={chartData} barGap={4} barSize={20}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
                        <XAxis
                            dataKey="name"
                            tick={{ fontSize: 11, fill: "#94a3b8" }}
                            axisLine={{ stroke: "#e2e8f0" }}
                            tickLine={false}
                        />
                        <YAxis
                            tick={{ fontSize: 11, fill: "#94a3b8" }}
                            axisLine={false}
                            tickLine={false}
                            tickFormatter={(value: number) => `$${value >= 1000 ? `${(value / 1000).toFixed(0)}k` : value}`}
                        />
                        <Tooltip
                            contentStyle={{
                                borderRadius: "12px",
                                border: "1px solid #e2e8f0",
                                boxShadow: "0 4px 6px -1px rgb(0 0 0 / 0.05)",
                                fontSize: "12px",
                            }}
                            formatter={(value: number | undefined) => [`$${(value ?? 0).toLocaleString()}`, undefined]}
                        />
                        <Bar dataKey="budgeted" name="Budgeted" radius={[4, 4, 0, 0]} fill="#10b981" />
                        <Bar dataKey="actual" name="Actual" radius={[4, 4, 0, 0]}>
                            {chartData.map((entry, index) => (
                                <Cell key={`cell-${index}`} fill={entry.isOver ? "#ef4444" : "#94a3b8"} />
                            ))}
                        </Bar>
                    </BarChart>
                </ResponsiveContainer>
            </div>
        </div>
    );
}
