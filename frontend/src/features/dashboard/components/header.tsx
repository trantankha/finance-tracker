import { Bell, Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { StreakDisplay } from "@/features/gamification/components/streak-display";

export function Header() {
    return (
        <header className="sticky top-0 z-40 flex h-16 w-full items-center justify-between border-b bg-background/95 px-6 backdrop-blur">
            <div className="flex w-full max-w-md items-center gap-2">
                <div className="relative w-full">
                    <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                    <Input
                        type="search"
                        placeholder="Search transactions, reports..."
                        className="w-full bg-muted/50 pl-9 md:w-80 lg:w-96"
                    />
                </div>
            </div>

            <div className="flex items-center gap-4">
                <StreakDisplay />

                <button className="relative rounded-full p-2 text-muted-foreground hover:bg-muted transition-colors">
                    <Bell className="h-5 w-5" />
                    <span className="absolute top-2 right-2 h-2 w-2 rounded-full bg-red-500 ring-2 ring-background" />
                </button>

                <div className="flex items-center gap-3 pl-4 border-l">
                    <div className="hidden text-right md:block">
                        <p className="text-sm font-medium leading-none">Alex Sterling</p>
                        <p className="text-xs text-muted-foreground">Personal Account</p>
                    </div>
                    <Avatar>
                        <AvatarImage src="https://github.com/shadcn.png" />
                        <AvatarFallback>AS</AvatarFallback>
                    </Avatar>
                </div>
            </div>
        </header>
    );
}

