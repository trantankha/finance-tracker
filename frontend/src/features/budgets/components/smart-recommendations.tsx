"use client";

import { Budget } from "../types";
import { Lightbulb, TrendingDown, Sparkles } from "lucide-react";

interface SmartRecommendationsProps {
    budgets: Budget[];
}

interface Recommendation {
    icon: React.ReactNode;
    title: string;
    description: string;
    highlight?: string;
    iconBg: string;
}

export function SmartRecommendations({ budgets }: SmartRecommendationsProps) {
    const recommendations: Recommendation[] = [];

    // Generate recommendations based on budget data
    const warningBudgets = budgets.filter(b => {
        const pct = (b.spent / b.amount) * 100;
        return pct >= 80 && pct < 100;
    });

    const overBudgets = budgets.filter(b => b.spent > b.amount);

    const underBudgets = budgets.filter(b => {
        const pct = (b.spent / b.amount) * 100;
        return pct < 50;
    });

    if (warningBudgets.length > 0) {
        const b = warningBudgets[0];
        const pct = Math.round((b.spent / b.amount) * 100);
        const remaining = b.amount - b.spent;
        recommendations.push({
            icon: <TrendingDown className="h-4 w-4 text-amber-600" />,
            iconBg: "bg-amber-100",
            title: `Optimize ${b.category.name}`,
            description: `You've spent ${pct}% of your ${b.category.name} budget. Cutting back could save you`,
            highlight: `$${remaining.toFixed(0)}`,
        });
    }

    if (overBudgets.length > 0) {
        const b = overBudgets[0];
        const overAmount = b.spent - b.amount;
        recommendations.push({
            icon: <Lightbulb className="h-4 w-4 text-red-600" />,
            iconBg: "bg-red-100",
            title: "Budget Alert",
            description: `${b.category.name} is over budget by`,
            highlight: `$${overAmount.toFixed(0)}`,
        });
    }

    if (underBudgets.length > 0) {
        const totalSaved = underBudgets.reduce((sum, b) => sum + (b.amount - b.spent), 0);
        recommendations.push({
            icon: <Sparkles className="h-4 w-4 text-emerald-600" />,
            iconBg: "bg-emerald-100",
            title: "Savings Opportunity",
            description: `You have an extra potential savings across ${underBudgets.length} categories totaling`,
            highlight: `$${totalSaved.toFixed(0)}`,
        });
    }

    // Always show at least one generic recommendation
    if (recommendations.length === 0) {
        recommendations.push({
            icon: <Sparkles className="h-4 w-4 text-blue-600" />,
            iconBg: "bg-blue-100",
            title: "Great Job!",
            description: "All your budgets are on track. Keep it up!",
        });
    }

    return (
        <div className="rounded-2xl border border-slate-200 bg-white p-5">
            <h3 className="text-base font-semibold text-slate-900 flex items-center gap-2 mb-4">
                <Sparkles className="h-4 w-4 text-emerald-500" />
                Smart Recommendations
            </h3>
            <div className="space-y-4">
                {recommendations.map((rec, idx) => (
                    <div key={idx} className="flex gap-3">
                        <div className={`flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-xl ${rec.iconBg}`}>
                            {rec.icon}
                        </div>
                        <div>
                            <p className="text-sm font-semibold text-slate-900">{rec.title}</p>
                            <p className="text-xs text-slate-500 mt-0.5 leading-relaxed">
                                {rec.description}{" "}
                                {rec.highlight && (
                                    <span className="font-bold text-emerald-600">{rec.highlight}</span>
                                )}
                            </p>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}
