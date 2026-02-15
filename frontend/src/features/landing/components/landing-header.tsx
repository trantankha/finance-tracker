import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Wallet } from "lucide-react";

export function LandingHeader() {
    return (
        <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
            <div className="container mx-auto px-4 md:px-8 flex h-16 items-center justify-between">
                <div className="flex items-center gap-2">
                    <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-green-500 text-white">
                        <Wallet className="h-5 w-5" />
                    </div>
                    <span className="text-xl font-bold tracking-tight">Expenso</span>
                </div>

                <nav className="hidden gap-6 md:flex">
                    <Link href="#features" className="text-sm font-medium text-muted-foreground transition-colors hover:text-primary">
                        Features
                    </Link>
                    <Link href="#pricing" className="text-sm font-medium text-muted-foreground transition-colors hover:text-primary">
                        Pricing
                    </Link>
                    <Link href="#about" className="text-sm font-medium text-muted-foreground transition-colors hover:text-primary">
                        About
                    </Link>
                </nav>

                <div className="flex items-center gap-4">
                    <Link href="/login">
                        <Button variant="ghost" size="sm">
                            Login
                        </Button>
                    </Link>
                    <Link href="/register">
                        <Button size="sm" className="bg-green-500 text-white hover:bg-green-600">
                            Sign Up
                        </Button>
                    </Link>
                </div>
            </div>
        </header>
    );
}
