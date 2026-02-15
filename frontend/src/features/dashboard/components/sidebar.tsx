"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { cn } from "@/lib/utils";
import { LayoutDashboard, ReceiptText, PieChart, Wallet, LineChart, TrendingUp, LogOut } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/features/auth/hooks/useAuth";

const sidebarItems = [
    { name: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
    { name: "Transactions", href: "/transactions", icon: ReceiptText },
    { name: "Budgets", href: "/budgets", icon: PieChart },
    { name: "Analytics", href: "/analytics", icon: LineChart },
    { name: "Wallets", href: "/wallets", icon: Wallet },
];

export function Sidebar() {
    const pathname = usePathname();
    const router = useRouter();
    const logout = useAuth((state) => state.logout);

    const handleLogout = () => {
        logout();
        router.push("/login");
    };

    return (
        <aside className="hidden h-screen w-64 flex-col border-r bg-card px-4 py-6 md:flex fixed left-0 top-0 overflow-y-auto">
            <div className="flex items-center gap-2 px-2 py-4 mb-8">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-600 text-white">
                    <TrendingUp className="h-5 w-5" />
                </div>
                <span className="text-xl font-bold tracking-tight">FinVue</span>
            </div>

            <nav className="flex-1 space-y-1">
                {sidebarItems.map((item) => {
                    const isActive = pathname === item.href;
                    return (
                        <Link
                            key={item.href}
                            href={item.href}
                            className={cn(
                                "flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                                isActive
                                    ? "bg-blue-600 text-white"
                                    : "text-muted-foreground hover:bg-muted hover:text-foreground"
                            )}
                        >
                            <item.icon className="h-5 w-5" />
                            {item.name}
                        </Link>
                    );
                })}
            </nav>

            <div className="mt-auto">
                <div className="rounded-xl bg-blue-50 p-4 mb-4">
                    <h4 className="mb-1 text-sm font-semibold text-blue-900">Pro Plan</h4>
                    <p className="mb-3 text-xs text-blue-700">
                        Get advanced insights and unlimited wallets.
                    </p>
                    <Button size="sm" className="w-full bg-blue-600 hover:bg-blue-700 text-white">
                        Upgrade
                    </Button>
                </div>
                <Button
                    variant="ghost"
                    className="w-full justify-start text-muted-foreground hover:text-red-500"
                    onClick={handleLogout}
                >
                    <LogOut className="mr-2 h-4 w-4" />
                    Log Out
                </Button>
            </div>
        </aside>
    );
}

