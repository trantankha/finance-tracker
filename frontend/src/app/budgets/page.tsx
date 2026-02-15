"use client";

import DashboardLayout from "@/features/dashboard/layouts/dashboard-layout";
import { useBudgets, useDeleteBudget } from "@/features/budgets/api/use-budgets";
import { BudgetCard } from "@/features/budgets/components/budget-card";
import { BudgetSummary } from "@/features/budgets/components/budget-summary";
import { BudgetChart } from "@/features/budgets/components/budget-chart";
import { SmartRecommendations } from "@/features/budgets/components/smart-recommendations";
import { AddBudgetDialog } from "@/features/budgets/components/add-budget-dialog";
import { useState } from "react";
import { format } from "date-fns";
import { Button } from "@/components/ui/button";
import { ChevronLeft, ChevronRight, Plus } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { Budget } from "@/features/budgets/types";
import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { toast } from "sonner";

export default function BudgetsPage() {
    const [currentDate, setCurrentDate] = useState(new Date());
    const month = currentDate.getMonth() + 1;
    const year = currentDate.getFullYear();

    const { data: budgets, isLoading } = useBudgets(month, year);
    const { mutate: deleteBudget } = useDeleteBudget();

    const [deleteId, setDeleteId] = useState<string | null>(null);

    const handlePreviousMonth = () => {
        const newDate = new Date(currentDate);
        newDate.setMonth(newDate.getMonth() - 1);
        setCurrentDate(newDate);
    };

    const handleNextMonth = () => {
        const newDate = new Date(currentDate);
        newDate.setMonth(newDate.getMonth() + 1);
        setCurrentDate(newDate);
    };

    const handleEdit = (budget: Budget) => {
        // TODO: Implement edit dialog
        toast.info("Edit functionality coming soon!");
    };

    const handleDelete = (id: string) => {
        setDeleteId(id);
    };

    const confirmDelete = () => {
        if (deleteId) {
            deleteBudget(deleteId);
            setDeleteId(null);
        }
    };

    return (
        <DashboardLayout>
            <div className="flex flex-col space-y-6">
                {/* Page Header */}
                <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                    <div>
                        <h2 className="text-2xl font-bold tracking-tight text-slate-900">Budget Management</h2>
                        <p className="text-sm text-slate-500">
                            Monitor your spending and reach your financial goals.
                        </p>
                    </div>
                    <div className="flex items-center gap-3">
                        {/* Month Navigation */}
                        <div className="flex items-center gap-1 rounded-xl border border-slate-200 bg-white px-2 py-1">
                            <Button variant="ghost" size="icon" className="h-8 w-8" onClick={handlePreviousMonth}>
                                <ChevronLeft className="h-4 w-4" />
                            </Button>
                            <span className="text-sm font-semibold text-slate-700 min-w-[120px] text-center">
                                {format(currentDate, "MMMM yyyy")}
                            </span>
                            <Button variant="ghost" size="icon" className="h-8 w-8" onClick={handleNextMonth}>
                                <ChevronRight className="h-4 w-4" />
                            </Button>
                        </div>
                        <AddBudgetDialog month={month} year={year} />
                    </div>
                </div>

                {/* Loading state */}
                {isLoading ? (
                    <div className="space-y-4">
                        <div className="grid gap-4 md:grid-cols-3">
                            {[1, 2, 3].map((i) => (
                                <Skeleton key={i} className="h-[110px] rounded-2xl" />
                            ))}
                        </div>
                        <div className="grid gap-4 md:grid-cols-2">
                            {[1, 2, 3, 4].map((i) => (
                                <Skeleton key={i} className="h-[140px] rounded-2xl" />
                            ))}
                        </div>
                    </div>
                ) : (
                    <>
                        {/* Summary Cards */}
                        {budgets && budgets.length > 0 && (
                            <BudgetSummary budgets={budgets} />
                        )}

                        {/* Main Content Grid: Budgets + Recommendations */}
                        <div className="grid gap-6 lg:grid-cols-3">
                            {/* Left Column: Active Budgets + Chart */}
                            <div className="lg:col-span-2 space-y-6">
                                {/* Active Budgets */}
                                <div>
                                    <h3 className="text-lg font-semibold text-slate-900 mb-4">Active Budgets</h3>
                                    {budgets?.length === 0 ? (
                                        <div className="rounded-2xl border-2 border-dashed border-slate-200 bg-slate-50/50 p-12 text-center">
                                            <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-slate-100">
                                                <Plus className="h-6 w-6 text-slate-400" />
                                            </div>
                                            <p className="text-sm font-medium text-slate-600">No budgets set for this month</p>
                                            <p className="text-xs text-slate-400 mt-1">Create a budget to start tracking your spending</p>
                                        </div>
                                    ) : (
                                        <div className="grid gap-4 sm:grid-cols-2">
                                            {budgets?.map((budget) => (
                                                <BudgetCard
                                                    key={budget.id}
                                                    budget={budget}
                                                    onEdit={handleEdit}
                                                    onDelete={handleDelete}
                                                />
                                            ))}
                                        </div>
                                    )}
                                </div>

                                {/* Budget vs Actual Chart */}
                                {budgets && budgets.length > 0 && (
                                    <BudgetChart budgets={budgets} />
                                )}
                            </div>

                            {/* Right Column: Smart Recommendations */}
                            {budgets && budgets.length > 0 && (
                                <div className="space-y-4">
                                    <SmartRecommendations budgets={budgets} />
                                </div>
                            )}
                        </div>
                    </>
                )}
            </div>

            {/* Delete Confirmation Dialog */}
            <AlertDialog open={!!deleteId} onOpenChange={() => setDeleteId(null)}>
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle>Delete this budget?</AlertDialogTitle>
                        <AlertDialogDescription>
                            This will remove the budget limit for this category. Your transactions will not be affected.
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel>Cancel</AlertDialogCancel>
                        <AlertDialogAction
                            className="bg-red-600 hover:bg-red-700"
                            onClick={confirmDelete}
                        >
                            Delete
                        </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        </DashboardLayout>
    );
}
