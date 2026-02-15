"use client";

import DashboardLayout from "@/features/dashboard/layouts/dashboard-layout";
import { TransactionFilters } from "@/features/transactions/components/transaction-filters";
import { TransactionTable } from "@/features/transactions/components/transaction-table";
import { AddTransactionDialog } from "@/features/transactions/components/add-transaction-dialog";
import { ScanReceiptDialog } from "@/features/transactions/components/scan-receipt-dialog";
import { StatsCards } from "@/features/dashboard/components/stats-cards";
import { Button } from "@/components/ui/button";
import { Download } from "lucide-react";
import { api } from "@/lib/axios";
import { toast } from "sonner";
import { useState } from "react";

export default function TransactionsPage() {
    const [isExporting, setIsExporting] = useState(false);

    const handleExport = async () => {
        setIsExporting(true);
        try {
            const response = await api.get("/transactions/export", {
                responseType: "blob",
            });

            // Create a download link
            const url = window.URL.createObjectURL(new Blob([response.data]));
            const link = document.createElement("a");
            link.href = url;
            link.setAttribute("download", "transactions.csv");
            document.body.appendChild(link);
            link.click();
            link.remove();
            window.URL.revokeObjectURL(url);

            toast.success("Transactions exported successfully");
        } catch (error) {
            toast.error("Failed to export transactions");
            console.error(error);
        } finally {
            setIsExporting(false);
        }
    };

    return (
        <DashboardLayout>
            <div className="flex flex-col space-y-8">
                <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                    <div>
                        <h2 className="text-2xl font-bold tracking-tight">Transaction Management</h2>
                        <p className="text-muted-foreground">
                            Track and organize your personal and business expenses.
                        </p>
                    </div>
                    <div className="flex items-center gap-2">
                        <Button
                            variant="outline"
                            className="bg-white"
                            onClick={handleExport}
                            disabled={isExporting}
                        >
                            <Download className="mr-2 h-4 w-4" />
                            {isExporting ? "Exporting..." : "Export"}
                        </Button>
                        <ScanReceiptDialog />
                        <AddTransactionDialog />
                    </div>
                </div>

                <StatsCards />

                <div className="space-y-4">
                    <TransactionFilters />
                    <TransactionTable />
                </div>
            </div>
        </DashboardLayout>
    );
}
