import { Zap, BarChart3, Calendar } from "lucide-react";

const features = [
    {
        icon: Zap,
        title: "Smart Tracking",
        description: "Automatically categorize every transaction using AI. Connect your bank accounts and watch your expenses organize themselves in seconds.",
        color: "text-green-500",
        bgColor: "bg-green-500/10",
    },
    {
        icon: BarChart3,
        title: "Real-time Analytics",
        description: "Visualize your spending patterns with interactive, high-fidelity charts. Identify trends and find opportunities to save effortlessly.",
        color: "text-blue-500",
        bgColor: "bg-blue-500/10",
    },
    {
        icon: Calendar,
        title: "Budget Planning",
        description: "Set custom spending limits and get instant alerts before you overspend. Create multiple budgets for different projects or categories.",
        color: "text-purple-500",
        bgColor: "bg-purple-500/10",
    },
];

export function FeaturesSection() {
    return (
        <section id="features" className="py-14 bg-background">
            <div className="container mx-auto px-4 md:px-8">
                <div className="mx-auto max-w-2xl text-center mb-16">
                    <h2 className="text-sm font-bold uppercase tracking-wider text-green-500 mb-4">Core Capabilities</h2>
                    <h3 className="text-3xl font-bold tracking-tight sm:text-4xl mb-4 text-foreground">
                        Designed for Financial Clarity
                    </h3>
                    <p className="text-lg text-muted-foreground">
                        Stop wondering where your money goes. Our powerful tools help you track, analyze, and optimize every cent automatically.
                    </p>
                </div>

                <div className="grid gap-8 md:grid-cols-3">
                    {features.map((feature, index) => (
                        <div key={index} className="rounded-2xl border bg-card p-8 shadow-sm transition-all hover:shadow-md hover:border-green-500/20">
                            <div className={`mb-6 flex h-14 w-14 items-center justify-center rounded-xl ${feature.bgColor}`}>
                                <feature.icon className={`h-7 w-7 ${feature.color}`} />
                            </div>
                            <h4 className="text-xl font-bold mb-3">{feature.title}</h4>
                            <p className="text-muted-foreground leading-relaxed">
                                {feature.description}
                            </p>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
}
