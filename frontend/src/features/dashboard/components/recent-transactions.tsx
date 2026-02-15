"use client";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ArrowUpRight, ArrowDownLeft } from "lucide-react";
import { useTransactions } from "@/features/transactions/api/use-transactions";
import { format } from "date-fns";
import { Skeleton } from "@/components/ui/skeleton";
import Link from "next/link";

export function RecentTransactions() {
    const { data: transactions, isLoading } = useTransactions({ limit: 5 });

    if (isLoading) {
        return (
            <Card className="col-span-4 lg:col-span-3">
                <CardHeader>
                    <CardTitle>Recent Transactions</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                    {Array.from({ length: 5 }).map((_, i) => (
                        <div key={i} className="flex items-center justify-between">
                            <div className="flex items-center gap-4">
                                <Skeleton className="h-10 w-10 rounded-lg" />
                                <div className="space-y-2">
                                    <Skeleton className="h-4 w-32" />
                                    <Skeleton className="h-3 w-24" />
                                </div>
                            </div>
                            <Skeleton className="h-4 w-16" />
                        </div>
                    ))}
                </CardContent>
            </Card>
        );
    }

    return (
        <Card className="col-span-4 lg:col-span-3">
            <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle>Recent Transactions</CardTitle>
                <Button variant="ghost" size="sm" className="text-blue-600 hover:bg-blue-50" asChild>
                    <Link href="/transactions">View All</Link>
                </Button>
            </CardHeader>
            <CardContent>
                <div className="space-y-6">
                    {transactions?.map((transaction) => {
                        const isIncome = transaction.type === 'income';
                        const Icon = isIncome ? ArrowDownLeft : ArrowUpRight; // Standard icons if no category icon
                        // In a real app, map category.icon string to Lucide icon or use an Icon component

                        return (
                            <div key={transaction.id} className="flex items-center justify-between">
                                <div className="flex items-center gap-4">
                                    <div className={`flex h-10 w-10 items-center justify-center rounded-lg ${isIncome
                                        ? "bg-green-100 text-green-600 dark:bg-green-900/20 dark:text-green-400"
                                        : "bg-red-100 text-red-600 dark:bg-red-900/20 dark:text-red-400"
                                        }`}>
                                        <Icon className="h-5 w-5" />
                                    </div>
                                    <div>
                                        <p className="font-medium text-sm leading-none">{transaction.description}</p>
                                        <p className="text-xs text-muted-foreground mt-1">
                                            {format(new Date(transaction.date), "MMM d, yyyy")}
                                        </p>
                                    </div>
                                </div>

                                <Badge variant="secondary" className="hidden sm:flex font-normal">
                                    {transaction.category?.name || "Uncategorized"}
                                </Badge>

                                <div className={`font-semibold ${isIncome ? 'text-green-600' : 'text-foreground'}`}>
                                    {isIncome ? '+' : ''}${Math.abs(transaction.amount).toFixed(2)}
                                </div>
                            </div>
                        );
                    })}
                    {(!transactions || transactions.length === 0) && (
                        <div className="text-center text-muted-foreground py-8">
                            No recent transactions found.
                        </div>
                    )}
                </div>
            </CardContent>
        </Card>
    );
}
