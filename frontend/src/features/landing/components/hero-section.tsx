import Link from "next/link";
import { Button } from "@/components/ui/button";
import { ArrowRight, Play, CheckCircle2, ShoppingBag, DollarSign } from "lucide-react";

export function HeroSection() {
    return (
        <section className="relative overflow-hidden bg-background pt-16 md:pt-20 lg:pt-32">
            <div className="container mx-auto px-4 md:px-8 relative z-10 flex flex-col gap-16 lg:flex-row lg:items-center">
                {/* Left Content */}
                <div className="flex flex-col gap-8 lg:w-1/2">
                    <div className="inline-flex w-fit items-center gap-2 rounded-full border bg-muted/50 px-3 py-1 text-xs font-medium text-muted-foreground">
                        <span className="flex h-2 w-2 rounded-full bg-green-500"></span>
                        Trusted by 50,000+ users worldwide
                    </div>

                    <h1 className="text-4xl font-bold tracking-tight sm:text-6xl text-foreground">
                        Master Your <br />
                        Money, <span className="text-green-500">Effortlessly</span>
                    </h1>

                    <p className="max-w-xl text-lg text-muted-foreground">
                        Take control of your personal and business finances with automated tracking, real-time analytics, and smart budget planning. All in one secure place.
                    </p>

                    <div className="flex flex-col gap-4 sm:flex-row">
                        <Link href="/register">
                            <Button size="lg" className="h-12 bg-green-500 px-8 text-base font-semibold text-white hover:bg-green-600 shadow-lg shadow-green-500/20">
                                Start for Free <ArrowRight className="ml-2 h-4 w-4" />
                            </Button>
                        </Link>
                        <Button variant="outline" size="lg" className="h-12 px-8 text-base font-semibold gap-2">
                            <Play className="h-4 w-4 fill-current" /> View Demo
                        </Button>
                    </div>

                    <div className="flex items-center gap-8 text-sm text-muted-foreground">
                        <div className="flex items-center gap-2">
                            <CheckCircle2 className="h-4 w-4 text-green-500" />
                            <span>No credit card required</span>
                        </div>
                        <div className="flex items-center gap-2">
                            <CheckCircle2 className="h-4 w-4 text-green-500" />
                            <span>14-day free trial</span>
                        </div>
                    </div>
                </div>

                {/* Right Content - Mockup */}
                <div className="relative lg:w-1/2">
                    {/* Decorative blurred background */}
                    <div className="absolute -inset-4 rounded-full bg-green-500/20 blur-3xl filter" />

                    <div className="relative rounded-2xl border bg-background/50 p-2 shadow-2xl backdrop-blur-sm">
                        <div className="rounded-xl bg-background border shadow-sm overflow-hidden">
                            {/* Mockup Header */}
                            <div className="flex items-center justify-between border-b px-4 py-3">
                                <div className="flex gap-1.5">
                                    <div className="h-3 w-3 rounded-full bg-red-500/20" />
                                    <div className="h-3 w-3 rounded-full bg-yellow-500/20" />
                                    <div className="h-3 w-3 rounded-full bg-green-500/20" />
                                </div>
                                <div className="text-xs font-medium text-muted-foreground">DASHBOARD OVERVIEW</div>
                            </div>

                            {/* Mockup Body */}
                            <div className="p-6 space-y-6">
                                <div className="grid grid-cols-2 gap-4">
                                    <div className="rounded-xl bg-muted/30 p-4">
                                        <div className="text-sm text-muted-foreground">Total Balance</div>
                                        <div className="text-2xl font-bold">$12,450.80</div>
                                    </div>
                                    <div className="rounded-xl bg-green-500/10 p-4">
                                        <div className="text-sm text-green-600">Monthly Spend</div>
                                        <div className="text-2xl font-bold text-green-600">$3,240.00</div>
                                    </div>
                                </div>

                                {/* Chart Area Mockup */}
                                <div className="h-40 w-full rounded-xl bg-gradient-to-br from-green-500/20 to-transparent border flex items-end justify-between p-4 px-8 overflow-hidden relative">
                                    <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-20"></div>
                                    {/* Simple bars */}
                                    <div className="w-8 h-12 bg-green-500/30 rounded-t-sm"></div>
                                    <div className="w-8 h-20 bg-green-500/40 rounded-t-sm"></div>
                                    <div className="w-8 h-16 bg-green-500/30 rounded-t-sm"></div>
                                    <div className="w-8 h-28 bg-green-500/60 rounded-t-sm shadow-lg shadow-green-500/20"></div>
                                    <div className="w-8 h-24 bg-green-500/40 rounded-t-sm"></div>
                                </div>

                                {/* Recent Transactions Mockup */}
                                <div className="space-y-3">
                                    <div className="flex items-center justify-between rounded-lg border p-3 bg-card">
                                        <div className="flex items-center gap-3">
                                            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-100 text-blue-600">
                                                <ShoppingBag className="h-5 w-5" />
                                            </div>
                                            <div>
                                                <div className="font-medium text-sm">Amazon Purchase</div>
                                                <div className="text-xs text-muted-foreground">Shopping</div>
                                            </div>
                                        </div>
                                        <div className="font-medium text-red-500 text-sm">-$84.00</div>
                                    </div>
                                    <div className="flex items-center justify-between rounded-lg border p-3 bg-card">
                                        <div className="flex items-center gap-3">
                                            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-green-100 text-green-600">
                                                <DollarSign className="h-5 w-5" />
                                            </div>
                                            <div>
                                                <div className="font-medium text-sm">Salary Deposit</div>
                                                <div className="text-xs text-muted-foreground">Income</div>
                                            </div>
                                        </div>
                                        <div className="font-medium text-green-500 text-sm">+$4,200.00</div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Background elements */}
            <div className="absolute top-0 right-0 -z-10 h-[600px] w-[600px] rounded-full bg-green-500/5 blur-3xl filter" />
            <div className="absolute bottom-0 left-0 -z-10 h-[400px] w-[400px] rounded-full bg-blue-500/5 blur-3xl filter" />
        </section>
    );
}
