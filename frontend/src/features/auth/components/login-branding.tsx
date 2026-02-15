import { Wallet } from "lucide-react";
import Image from "next/image";

export function LoginBranding() {
    return (
        <>
            {/* Logo */}
            <div className="flex items-center gap-2 text-2xl font-bold">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-green-500 text-white">
                    <Wallet className="h-6 w-6" />
                </div>
                <span>FinTrack</span>
            </div>

            {/* Main Content */}
            <div className="flex flex-col items-center justify-center space-y-8 text-center">
                {/* Placeholder for the hero image - using a div for now or simple illustration */}
                <div className="relative aspect-square w-[300px] max-w-md overflow-hidden rounded-2xl bg-gradient-to-tr from-green-800 to-green-600/20 p-8 shadow-2xl border border-white/10">
                    <Image
                        src="https://lh3.googleusercontent.com/aida-public/AB6AXuCJNLDdLneDqGVu5PdjDBgstxR7tGmTDfwLr0FNFWTYSgckZmUcwPOhnwReCpPPVtATX9JgzBdJ6of5eaCPUtw5ccyrsTp6jhk5bUUTdClOTBbGCZkxeWjEWsieEiGW6afNHm8H-ax4WEmkh2AO4mtrjDv3_C3k7-q9zPSW1elSpR-ypQGjWOexX_U-SkrUt7OtxewoKQPQy7Sfn1kF4ruDf9zzoEl_lhXhVDIF5d1pHEt3m0cVd0aW8my9Ux80XvFg7pl_RXOjwS-Z"
                        alt="Money Growth"
                        fill
                        className="object-cover"
                    />
                </div>

                <div className="max-w-md space-y-4 text-center">
                    <h1 className="text-4xl font-bold leading-tight tracking-tight">
                        Master your money with precision.
                    </h1>
                    <p className="text-lg text-green-100/80">
                        The intelligent way to manage personal and business expenses in one unified dashboard.
                    </p>
                </div>
            </div>

            {/* Footer Stats */}
            <div className="grid grid-cols-3 gap-8 pt-8">
                <div className="flex flex-col items-center justify-center">
                    <div className="text-2xl font-bold text-green-400">99.9%</div>
                    <div className="text-xs uppercase tracking-wider text-green-100/60">Accuracy</div>
                </div>
                <div className="flex flex-col items-center justify-center">
                    <div className="text-2xl font-bold text-green-400">24/7</div>
                    <div className="text-xs uppercase tracking-wider text-green-100/60">Monitoring</div>
                </div>
                <div className="flex flex-col items-center justify-center">
                    <div className="text-2xl font-bold text-green-400">Free</div>
                    <div className="text-xs uppercase tracking-wider text-green-100/60">To Start</div>
                </div>
            </div>
        </>
    )
}
