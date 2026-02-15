"use client";

import { Wallet } from "../api/use-wallets";
import { cn } from "@/lib/utils";
import {
    Banknote,
    Building2,
    CreditCard,
    PiggyBank,
    TrendingUp,
    Wallet as WalletIcon,
    Trash2,
} from "lucide-react";
import {
    Tooltip,
    TooltipContent,
    TooltipProvider,
    TooltipTrigger,
} from "@/components/ui/tooltip";

const ICON_MAP: Record<string, React.ComponentType<{ className?: string }>> = {
    wallet: WalletIcon,
    cash: Banknote,
    bank: Building2,
    credit: CreditCard,
    savings: PiggyBank,
    investment: TrendingUp,
};

const TYPE_LABELS: Record<string, string> = {
    CASH: "Cash",
    BANK: "Bank Account",
    CREDIT: "Credit Card",
    SAVINGS: "Savings",
    INVESTMENT: "Investment",
};

const GRADIENT_MAP: Record<string, string> = {
    CASH: "from-emerald-500 to-green-600",
    BANK: "from-blue-500 to-indigo-600",
    CREDIT: "from-orange-500 to-red-500",
    SAVINGS: "from-violet-500 to-purple-600",
    INVESTMENT: "from-amber-500 to-yellow-600",
};

interface WalletCardProps {
    wallet: Wallet;
    onDelete?: (id: string) => void;
}

export function WalletCard({ wallet, onDelete }: WalletCardProps) {
    const Icon = ICON_MAP[wallet.icon] || ICON_MAP[wallet.type.toLowerCase()] || WalletIcon;
    const gradient = GRADIENT_MAP[wallet.type] || "from-gray-500 to-gray-600";
    const isLiability = wallet.type === "CREDIT";
    const formattedBalance = new Intl.NumberFormat("en-US", {
        style: "currency",
        currency: wallet.currency,
        minimumFractionDigits: 2,
    }).format(Math.abs(wallet.balance));

    return (
        <div
            className={cn(
                "relative overflow-hidden rounded-2xl p-6 text-white shadow-lg transition-all duration-300 hover:shadow-xl hover:scale-[1.02]",
                "bg-gradient-to-br",
                gradient
            )}
            style={{ minHeight: "180px" }}
        >
            {/* Background decoration  */}
            <div className="absolute -right-6 -top-6 h-32 w-32 rounded-full bg-white/10" />
            <div className="absolute -bottom-4 -left-4 h-24 w-24 rounded-full bg-white/5" />

            {/* Delete button */}
            {onDelete && (
                <button
                    onClick={(e) => {
                        e.stopPropagation();
                        onDelete(wallet.id);
                    }}
                    className="absolute right-3 top-3 rounded-full p-1.5 text-white/60 transition-colors hover:bg-white/20 hover:text-white"
                >
                    <Trash2 className="h-4 w-4" />
                </button>
            )}

            {/* Icon + Type */}
            <div className="relative mb-6 flex items-center gap-2">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/20 backdrop-blur-sm">
                    <Icon className="h-5 w-5" />
                </div>
                <div>
                    <p className="text-xs font-medium uppercase tracking-wider text-white/70">
                        {TYPE_LABELS[wallet.type]}
                    </p>
                    <p className="text-sm font-semibold leading-tight">{wallet.name}</p>
                </div>
            </div>

            {/* Balance */}
            <div className="relative">
                <p className="text-xs font-medium text-white/60 mb-1">
                    {isLiability ? "Amount Owed" : "Balance"}
                </p>
                <p className="text-2xl font-bold tracking-tight">
                    {isLiability && wallet.balance > 0 && "-"}
                    {formattedBalance}
                </p>
            </div>

            {/* Excluded badge */}
            {wallet.is_excluded && (
                <TooltipProvider>
                    <Tooltip>
                        <TooltipTrigger asChild>
                            <span className="absolute bottom-3 right-3 rounded-full bg-white/20 px-2 py-0.5 text-[10px] font-medium backdrop-blur-sm">
                                Excluded
                            </span>
                        </TooltipTrigger>
                        <TooltipContent>
                            <p>This wallet is excluded from net worth calculations</p>
                        </TooltipContent>
                    </Tooltip>
                </TooltipProvider>
            )}
        </div>
    );
}
