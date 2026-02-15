"use client";

import { useTransactions } from "../api/use-transactions";
import { DataTable } from "./data-table";
import { columns } from "./columns";
import { Loader2 } from "lucide-react";

export function TransactionTable() {
    const { data: transactions, isLoading } = useTransactions();

    if (isLoading) {
        return <div className="flex justify-center py-10"><Loader2 className="h-8 w-8 animate-spin text-muted-foreground" /></div>;
    }

    // Safety check just in case API returns undefined/null initially
    const safeData = transactions || [];

    return (
        <DataTable columns={columns} data={safeData} />
    );
}
