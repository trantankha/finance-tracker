"use client";

import { Budget } from "../types";
import { Button } from "@/components/ui/button";
import { Trash2, MoreHorizontal, Pencil } from "lucide-react";
import * as Icons from "lucide-react";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

interface BudgetCardProps {
    budget: Budget;
    onEdit: (budget: Budget) => void;
    onDelete: (id: string) => void;
}

type StatusType = "on-track" | "warning" | "over-budget";

function getStatus(spent: number, amount: number): StatusType {
    const percentage = (spent / amount) * 100;
    if (percentage >= 100) return "over-budget";
    if (percentage >= 80) return "warning";
    return "on-track";
}

const statusConfig: Record<StatusType, { label: string; bg: string; text: string; progressColor: string }> = {
    "on-track": {
        label: "ON TRACK",
        bg: "bg-emerald-50",
        text: "text-emerald-700",
        progressColor: "bg-emerald-500",
    },
    "warning": {
        label: "WARNING",
        bg: "bg-amber-50",
        text: "text-amber-700",
        progressColor: "bg-amber-500",
    },
    "over-budget": {
        label: "OVER BUDGET",
        bg: "bg-red-50",
        text: "text-red-700",
        progressColor: "bg-red-500",
    },
};

export function BudgetCard({ budget, onEdit, onDelete }: BudgetCardProps) {
    const percentage = Math.min((budget.spent / budget.amount) * 100, 100);
    const status = getStatus(budget.spent, budget.amount);
    const config = statusConfig[status];

    // Dynamic Icon
    const iconName = budget.category.icon || "HelpCircle";
    const IconComponent = (Icons as unknown as Record<string, React.ElementType>)[iconName] || Icons.HelpCircle;
    const iconColor = budget.category.color || "#6366f1";

    // Background tint based on category color
    const iconBgStyle = {
        backgroundColor: `${iconColor}15`,
    };

    return (
        <div className="group relative rounded-2xl border border-slate-200 bg-white p-5 transition-all duration-200 hover:shadow-md hover:border-slate-300">
            {/* Header: icon + name + status badge */}
            <div className="flex items-start justify-between mb-4">
                <div className="flex items-center gap-3">
                    <div
                        className="flex h-11 w-11 items-center justify-center rounded-xl"
                        style={iconBgStyle}
                    >
                        <IconComponent className="h-5 w-5" style={{ color: iconColor }} />
                    </div>
                    <div>
                        <h3 className="text-sm font-semibold text-slate-900">{budget.category.name}</h3>
                        <p className="text-xs text-slate-500">Monthly</p>
                    </div>
                </div>

                <div className="flex items-center gap-2">
                    <span className={`inline-flex items-center rounded-md px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide ${config.bg} ${config.text}`}>
                        {config.label}
                    </span>
                    <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="icon" className="h-7 w-7 opacity-0 group-hover:opacity-100 transition-opacity">
                                <MoreHorizontal className="h-4 w-4 text-slate-400" />
                            </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                            <DropdownMenuItem onClick={() => onEdit(budget)}>
                                <Pencil className="mr-2 h-3.5 w-3.5" /> Edit
                            </DropdownMenuItem>
                            <DropdownMenuItem className="text-red-600 focus:text-red-600" onClick={() => onDelete(budget.id)}>
                                <Trash2 className="mr-2 h-3.5 w-3.5" /> Delete
                            </DropdownMenuItem>
                        </DropdownMenuContent>
                    </DropdownMenu>
                </div>
            </div>

            {/* Spent / Budget amounts */}
            <div className="flex items-baseline justify-between mb-2">
                <div className="flex items-baseline gap-1.5">
                    <span className="text-xs text-slate-500">Spent:</span>
                    <span className="text-sm font-bold text-slate-900">${budget.spent.toLocaleString(undefined, { minimumFractionDigits: 0, maximumFractionDigits: 0 })}</span>
                </div>
                <span className="text-sm font-semibold text-slate-600">${budget.amount.toLocaleString(undefined, { minimumFractionDigits: 0, maximumFractionDigits: 0 })}</span>
            </div>

            {/* Progress bar */}
            <div className="h-2 w-full rounded-full bg-slate-100 overflow-hidden">
                <div
                    className={`h-full rounded-full transition-all duration-500 ${config.progressColor}`}
                    style={{ width: `${percentage}%` }}
                />
            </div>
        </div>
    );
}
