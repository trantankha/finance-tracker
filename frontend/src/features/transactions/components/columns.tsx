"use client";

import { ColumnDef } from "@tanstack/react-table";
import { Transaction } from "../types";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ArrowUpDown } from "lucide-react";
import { TransactionActions } from "./transaction-actions";

export const columns: ColumnDef<Transaction>[] = [
    {
        accessorKey: "date",
        header: ({ column }) => {
            return (
                <Button
                    variant="ghost"
                    onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
                >
                    Date
                    <ArrowUpDown className="ml-2 h-4 w-4" />
                </Button>
            );
        },
        cell: ({ row }) => {
            const date = new Date(row.getValue("date"));
            const formatted = new Intl.DateTimeFormat("en-US", {
                year: 'numeric', month: 'short', day: '2-digit', hour: '2-digit', minute: '2-digit'
            }).format(date);
            return <div className="font-medium text-muted-foreground">{formatted}</div>;
        },
    },
    {
        accessorKey: "category",
        header: "Category",
        cell: ({ row }) => {
            const category = row.original.category; // Assuming joined data, or fallback to manual mapping if needed
            return (
                <div className="flex items-center gap-2">
                    <Badge variant="outline" className="font-normal">
                        {category?.name || "Uncategorized"}
                    </Badge>
                </div>
            );
        },
    },
    {
        accessorKey: "description",
        header: "Description",
        cell: ({ row }) => <div className="font-medium">{row.getValue("description")}</div>,
    },
    {
        accessorKey: "type",
        header: "Type",
        cell: ({ row }) => {
            const type = row.getValue("type") as string;
            return (
                <Badge variant={type === 'income' ? 'default' : type === 'transfer' ? 'outline' : 'secondary'} className={
                    type === 'income' ? 'bg-green-100 text-green-700 hover:bg-green-100 border-none' :
                        type === 'transfer' ? 'bg-blue-100 text-blue-700 hover:bg-blue-100 border-none' :
                            'bg-red-100 text-red-700 hover:bg-red-100 border-none'
                }>
                    {type.charAt(0).toUpperCase() + type.slice(1)}
                </Badge>
            )
        },
    },
    {
        accessorKey: "amount",
        header: ({ column }) => {
            return (
                <Button
                    variant="ghost"
                    onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
                >
                    Amount
                    <ArrowUpDown className="ml-2 h-4 w-4" />
                </Button>
            );
        },
        cell: ({ row }) => {
            const amount = parseFloat(row.getValue("amount"));
            const type = row.original.type;
            const formatted = new Intl.NumberFormat("en-US", {
                style: "currency",
                currency: "USD",
            }).format(amount);

            return <div className={`font-bold ${type === 'income' ? 'text-green-600' : type === 'transfer' ? 'text-blue-600' : 'text-red-600'}`}>
                {type === 'income' ? '+' : type === 'transfer' ? '⇄ ' : '-'}{formatted.replace('-', '')}
            </div>;
        },
    },
    {
        id: "actions",
        cell: ({ row }) => <TransactionActions transaction={row.original} />,
    },
];
