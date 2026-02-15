import Link from "next/link";
import { Wallet, Twitter, Facebook, Instagram, Github } from "lucide-react";

export function LandingFooter() {
    return (
        <footer className="bg-background border-t">
            <div className="container mx-auto px-4 md:px-8 py-12 md:py-16">
                <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-4">
                    <div className="space-y-4">
                        <div className="flex items-center gap-2">
                            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-green-500 text-white">
                                <Wallet className="h-5 w-5" />
                            </div>
                            <span className="text-xl font-bold tracking-tight">Expenso</span>
                        </div>
                        <p className="text-sm text-muted-foreground w-3/4">
                            The ultimate expense management platform designed to help you thrive financially in the modern world.
                        </p>
                    </div>

                    <div>
                        <h4 className="font-semibold mb-4">Product</h4>
                        <ul className="space-y-3 text-sm text-muted-foreground">
                            <li><Link href="#" className="hover:text-green-500 transition-colors">Features</Link></li>
                            <li><Link href="#" className="hover:text-green-500 transition-colors">Pricing</Link></li>
                            <li><Link href="#" className="hover:text-green-500 transition-colors">Integrations</Link></li>
                            <li><Link href="#" className="hover:text-green-500 transition-colors">Mobile App</Link></li>
                        </ul>
                    </div>

                    <div>
                        <h4 className="font-semibold mb-4">Company</h4>
                        <ul className="space-y-3 text-sm text-muted-foreground">
                            <li><Link href="#" className="hover:text-green-500 transition-colors">About Us</Link></li>
                            <li><Link href="#" className="hover:text-green-500 transition-colors">Careers</Link></li>
                            <li><Link href="#" className="hover:text-green-500 transition-colors">Privacy Policy</Link></li>
                            <li><Link href="#" className="hover:text-green-500 transition-colors">Contact</Link></li>
                        </ul>
                    </div>

                    <div>
                        <h4 className="font-semibold mb-4">Connect</h4>
                        <div className="flex gap-4">
                            <Link href="#" className="text-muted-foreground hover:text-green-500 transition-colors">
                                <Twitter className="h-5 w-5" />
                            </Link>
                            <Link href="#" className="text-muted-foreground hover:text-green-500 transition-colors">
                                <Facebook className="h-5 w-5" />
                            </Link>
                            <Link href="#" className="text-muted-foreground hover:text-green-500 transition-colors">
                                <Instagram className="h-5 w-5" />
                            </Link>
                            <Link href="#" className="text-muted-foreground hover:text-green-500 transition-colors">
                                <Github className="h-5 w-5" />
                            </Link>
                        </div>
                    </div>
                </div>

                <div className="mt-12 flex justify-center border-t pt-8 text-sm text-muted-foreground">
                    <p>© 2026 Expenso Inc. All rights reserved.</p>
                </div>
            </div>
        </footer>
    );
}
