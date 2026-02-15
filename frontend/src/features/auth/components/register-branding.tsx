import { Wallet, Quote } from "lucide-react";

export function RegisterBranding() {
    return (
        <>
            {/* Logo */}
            <div className="flex items-center gap-2 text-2xl font-bold">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-green-500 text-white">
                    <Wallet className="h-6 w-6" />
                </div>
                <span>FinanceFlow</span>
            </div>

            {/* Main Content */}
            <div className="max-w-md space-y-8">
                <Quote className="h-12 w-12 text-green-500/50 fill-green-500/50" />

                <div className="space-y-4">
                    <h1 className="text-5xl font-bold leading-tight tracking-tight">
                        Take control of your <span className="text-green-400">financial future</span> today.
                    </h1>
                    <p className="text-lg text-green-100/80 leading-relaxed">
                        Small steps lead to big wealth. Join over 50,000 users managing their personal and business finances with ease.
                    </p>
                </div>

                {/* Social Proof */}
                <div className="flex items-center gap-4 pt-4">
                    <div className="flex -space-x-3">
                        {[1, 2, 3].map((i) => (
                            <div key={i} className="h-10 w-10 rounded-full border-2 border-[#0a3a2a] bg-zinc-800 overflow-hidden relative">
                                {/* Placeholder avatars */}
                                <div className="absolute inset-0 bg-gradient-to-br from-gray-400 to-gray-600"></div>
                            </div>
                        ))}
                        <div className="flex h-10 w-10 items-center justify-center rounded-full border-2 border-[#0a3a2a] bg-green-600 text-[10px] font-bold">
                            +50k
                        </div>
                    </div>
                    <div className="text-sm font-medium text-green-100/90">
                        Trusted by modern professionals
                    </div>
                </div>
            </div>

            {/* Footer spacer to keep alignment if needed, or just empty */}
            <div></div>
        </>
    )
}
