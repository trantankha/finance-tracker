import Link from "next/link";
import { Button } from "@/components/ui/button";

export function CTASection() {
    return (
        <section className="pt-14 pb-26 bg-background">
            <div className="container mx-auto px-4 md:px-8">
                <div className="relative overflow-hidden rounded-3xl bg-[#0a2018] px-6 py-12 shadow-2xl sm:px-16 lg:flex lg:gap-x-20 lg:px-24">
                    <div className="mx-auto max-w-md text-center lg:mx-0 lg:flex-auto lg:max-w-none lg:py-32 lg:text-left relative z-10 w-full flex flex-col lg:flex-row items-center justify-between">
                        <div className="mb-8 lg:mb-0">
                            <h2 className="text-3xl font-bold tracking-tight text-white sm:text-4xl">
                                Ready to take control?
                            </h2>
                            <p className="mt-6 text-lg leading-8 text-gray-300 max-w-lg">
                                Join thousands of users who are already saving more and stressing less. Start your 14-day free trial today.
                            </p>
                        </div>

                        <div className="flex items-center gap-x-6 lg:mt-0 lg:flex-shrink-0">
                            <Link href="/register">
                                <Button size="lg" className="bg-green-500 hover:bg-green-400 text-white font-semibold h-14 px-8 text-lg shadow-xl shadow-green-900/20">
                                    Get Started Now
                                </Button>
                            </Link>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
}
