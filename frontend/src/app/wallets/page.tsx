"use client";

import DashboardLayout from "@/features/dashboard/layouts/dashboard-layout";
import { useWallets, useNetWorth, useDeleteWallet } from "@/features/wallets/api/use-wallets";
import { WalletCard } from "@/features/wallets/components/wallet-card";
import { CreateWalletDialog } from "@/features/wallets/components/create-wallet-dialog";
import { TransferDialog } from "@/features/wallets/components/transfer-dialog";
import { TrendingUp, TrendingDown, DollarSign, Loader2 } from "lucide-react";
import { toast } from "sonner";

const LIABILITY_TYPES = new Set(["CREDIT"]);

export default function WalletsPage() {
    const { data: wallets = [], isLoading } = useWallets();
    const { data: netWorth } = useNetWorth();
    const deleteWallet = useDeleteWallet();

    const assetWallets = wallets.filter((w) => !LIABILITY_TYPES.has(w.type));
    const liabilityWallets = wallets.filter((w) => LIABILITY_TYPES.has(w.type));

    const handleDelete = async (id: string) => {
        try {
            await deleteWallet.mutateAsync(id);
            toast.success("Wallet deleted");
        } catch {
            toast.error("Failed to delete wallet");
        }
    };

    const formatCurrency = (val: number) =>
        new Intl.NumberFormat("en-US", {
            style: "currency",
            currency: "USD",
            minimumFractionDigits: 2,
        }).format(val);

    return (
        <DashboardLayout>
            <div className="space-y-8">
                {/* Header */}
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-3xl font-bold tracking-tight">Wallet Management</h1>
                        <p className="text-muted-foreground">
                            Manage your accounts, cards, and track your net worth.
                        </p>
                    </div>
                    <div className="flex gap-3">
                        <TransferDialog />
                        <CreateWalletDialog />
                    </div>
                </div>

                {/* Net Worth Banner */}
                {netWorth && (
                    <div className="grid gap-4 md:grid-cols-3">
                        <div className="rounded-xl border bg-card p-6 shadow-sm">
                            <div className="flex items-center gap-2 mb-2">
                                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-100 dark:bg-emerald-500/10">
                                    <TrendingUp className="h-4 w-4 text-emerald-600" />
                                </div>
                                <p className="text-sm font-medium text-muted-foreground">Total Assets</p>
                            </div>
                            <p className="text-2xl font-bold text-emerald-600">
                                {formatCurrency(netWorth.total_assets)}
                            </p>
                        </div>

                        <div className="rounded-xl border bg-card p-6 shadow-sm">
                            <div className="flex items-center gap-2 mb-2">
                                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-red-100 dark:bg-red-500/10">
                                    <TrendingDown className="h-4 w-4 text-red-600" />
                                </div>
                                <p className="text-sm font-medium text-muted-foreground">Total Liabilities</p>
                            </div>
                            <p className="text-2xl font-bold text-red-500">
                                {formatCurrency(netWorth.total_liabilities)}
                            </p>
                        </div>

                        <div className="rounded-xl border bg-card p-6 shadow-sm bg-gradient-to-br from-violet-50 to-indigo-50 dark:from-violet-500/5 dark:to-indigo-500/5">
                            <div className="flex items-center gap-2 mb-2">
                                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-violet-100 dark:bg-violet-500/10">
                                    <DollarSign className="h-4 w-4 text-violet-600" />
                                </div>
                                <p className="text-sm font-medium text-muted-foreground">Net Worth</p>
                            </div>
                            <p className="text-2xl font-bold text-violet-600">
                                {formatCurrency(netWorth.net_worth)}
                            </p>
                        </div>
                    </div>
                )}

                {isLoading && (
                    <div className="flex items-center justify-center py-12">
                        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
                    </div>
                )}

                {/* Asset Wallets */}
                {assetWallets.length > 0 && (
                    <div>
                        <h2 className="mb-4 text-lg font-semibold flex items-center gap-2">
                            <TrendingUp className="h-5 w-5 text-emerald-500" />
                            Assets
                        </h2>
                        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                            {assetWallets.map((wallet) => (
                                <WalletCard
                                    key={wallet.id}
                                    wallet={wallet}
                                    onDelete={handleDelete}
                                />
                            ))}
                        </div>
                    </div>
                )}

                {/* Liability Wallets */}
                {liabilityWallets.length > 0 && (
                    <div>
                        <h2 className="mb-4 text-lg font-semibold flex items-center gap-2">
                            <TrendingDown className="h-5 w-5 text-red-500" />
                            Liabilities
                        </h2>
                        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                            {liabilityWallets.map((wallet) => (
                                <WalletCard
                                    key={wallet.id}
                                    wallet={wallet}
                                    onDelete={handleDelete}
                                />
                            ))}
                        </div>
                    </div>
                )}

                {/* Empty state */}
                {!isLoading && wallets.length === 0 && (
                    <div className="flex flex-col items-center justify-center rounded-xl border border-dashed py-16">
                        <DollarSign className="mb-4 h-12 w-12 text-muted-foreground/50" />
                        <h3 className="mb-1 text-lg font-semibold">No wallets yet</h3>
                        <p className="mb-4 text-sm text-muted-foreground">
                            Create your first wallet to start tracking your finances.
                        </p>
                        <CreateWalletDialog />
                    </div>
                )}
            </div>
        </DashboardLayout>
    );
}
