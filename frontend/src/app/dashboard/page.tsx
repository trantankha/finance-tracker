import DashboardLayout from "@/features/dashboard/layouts/dashboard-layout";
import { StatsCards } from "@/features/dashboard/components/stats-cards";
import { IncomeExpenseChart } from "@/features/dashboard/components/income-expense-chart";
import { CategoryChart } from "@/features/dashboard/components/category-chart";
import { RecentTransactions } from "@/features/dashboard/components/recent-transactions";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";

export default function DashboardPage() {
    return (
        <DashboardLayout>
            <div className="flex items-center justify-between mb-8">
                <div>
                    <h2 className="text-2xl font-bold tracking-tight">Financial Overview</h2>
                    <p className="text-muted-foreground">Welcome back, here&apos;s what&apos;s happening with your money.</p>
                </div>
                <div className="flex items-center gap-2">
                    <Button className="bg-blue-600 hover:bg-blue-700 text-white">
                        <Plus className="mr-2 h-4 w-4" /> Quick Add Transaction
                    </Button>
                </div>
            </div>

            <div className="space-y-8">
                <StatsCards />

                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
                    <div className="col-span-4">
                        <IncomeExpenseChart />
                    </div>
                    <div className="col-span-3">
                        <CategoryChart />
                    </div>
                </div>

                <div className="grid gap-4 md:grid-cols-1">
                    <RecentTransactions />
                </div>
            </div>
        </DashboardLayout>
    );
}
