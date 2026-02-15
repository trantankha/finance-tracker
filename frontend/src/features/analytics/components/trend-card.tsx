"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ArrowDown, ArrowUp, Minus } from "lucide-react";
import { cn } from "@/lib/utils";

interface TrendCardProps {
    title: string;
    description?: string;
    currentAmount: number;
    previousAmount: number;
    percentChange: number;
    trend?: "up" | "down" | "neutral";
    // trend: "up" is usually bad for expenses, good for income. 
    // Let's rely on the caller to interpret color, or just pass a "positiveIsGood" prop.
    positiveIsGood?: boolean;
}

export function TrendCard({
    title,
    description,
    currentAmount,
    previousAmount,
    percentChange,
    positiveIsGood = false
}: TrendCardProps) {

    // Determine color based on context
    // If expenses went UP (positive change), that is BAD (red).
    // If income went UP, that is GOOD (green).

    let colorClass = "text-zinc-500";
    let Icon = Minus;

    if (percentChange > 0) {
        Icon = ArrowUp;
        colorClass = positiveIsGood ? "text-green-600" : "text-red-600";
    } else if (percentChange < 0) {
        Icon = ArrowDown;
        colorClass = positiveIsGood ? "text-red-600" : "text-green-600";
    }

    const formattedCurrent = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(currentAmount);

    return (
        <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">
                    {title}
                </CardTitle>
                <div className={cn("flex items-center text-xs font-bold", colorClass)}>
                    {percentChange > 0 ? "+" : ""}{percentChange}%
                    <Icon className="ml-1 h-3 w-3" />
                </div>
            </CardHeader>
            <CardContent>
                <div className="text-2xl font-bold">{formattedCurrent}</div>
                {description && (
                    <p className="text-xs text-muted-foreground mt-1">
                        {description}
                    </p>
                )}
            </CardContent>
        </Card>
    );
}
