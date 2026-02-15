"use client";

import { Budget } from "../types";
import { TrendingUp, AlertCircle, Wallet } from "lucide-react";

interface BudgetSummaryProps {
    budgets: Budget[];
}

export function BudgetSummary({ budgets }: BudgetSummaryProps) {
    const totalBudgeted = budgets.reduce((sum, b) => sum + b.amount, 0);
    const totalSpent = budgets.reduce((sum, b) => sum + b.spent, 0);
    const remaining = totalBudgeted - totalSpent;
    const usedPercentage = totalBudgeted > 0 ? ((totalSpent / totalBudgeted) * 100).toFixed(1) : "0";

    return (
        <div className="grid gap-4 md:grid-cols-3">
            {/* Total Budgeted */}
            <div className="rounded-2xl border border-slate-200 bg-white p-5">
                <p className="text-sm text-slate-500 mb-1">Total Budgeted</p>
                <div className="flex items-baseline gap-2">
                    <span className="text-3xl font-bold text-slate-900">
                        ${totalBudgeted.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                    </span>
                </div>
                <div className="flex items-center gap-1 mt-2">
                    <TrendingUp className="h-3.5 w-3.5 text-emerald-500" />
                    <span className="text-xs text-emerald-600 font-medium">
                        {budgets.length} active {budgets.length === 1 ? "budget" : "budgets"}
                    </span>
                </div>
            </div>

            {/* Total Spent */}
            <div className="rounded-2xl border border-slate-200 bg-white p-5">
                <p className="text-sm text-slate-500 mb-1">Total Spent</p>
                <div className="flex items-baseline gap-2">
                    <span className="text-3xl font-bold text-slate-900">
                        ${totalSpent.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                    </span>
                </div>
                <div className="flex items-center gap-1 mt-2">
                    <AlertCircle className="h-3.5 w-3.5 text-amber-500" />
                    <span className="text-xs text-amber-600 font-medium">
                        {usedPercentage}% used
                    </span>
                </div>
            </div>

            {/* Remaining Balance */}
            <div className="rounded-2xl border border-slate-200 bg-white p-5">
                <p className="text-sm text-slate-500 mb-1">Remaining Balance</p>
                <div className="flex items-baseline gap-2">
                    <span className={`text-3xl font-bold ${remaining >= 0 ? "text-emerald-600" : "text-red-600"}`}>
                        ${Math.abs(remaining).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                    </span>
                </div>
                <div className="flex items-center gap-1 mt-2">
                    <Wallet className="h-3.5 w-3.5 text-blue-500" />
                    <span className="text-xs text-blue-600 font-medium">
                        {remaining >= 0 ? "Under budget" : "Over budget"}
                    </span>
                </div>
            </div>
        </div>
    );
}
