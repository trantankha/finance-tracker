"use client";

import { useState, useEffect, useRef } from "react";
import { Flame } from "lucide-react";
import { useGamification } from "../api/use-gamification";
import { ConfettiEffect } from "./confetti-effect";
import {
    Tooltip,
    TooltipContent,
    TooltipProvider,
    TooltipTrigger,
} from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";

export function StreakDisplay() {
    const { data: status } = useGamification();
    const [showConfetti, setShowConfetti] = useState(false);
    const prevBadgeCountRef = useRef<number | null>(null);

    const streak = status?.streak.current_streak ?? 0;
    const longestStreak = status?.streak.longest_streak ?? 0;
    const earnedBadges = status?.badges.filter((b) => b.earned) ?? [];
    const badgeCount = earnedBadges.length;

    // Trigger confetti when new badges are earned
    useEffect(() => {
        if (prevBadgeCountRef.current !== null && badgeCount > prevBadgeCountRef.current) {
            setShowConfetti(true);
        }
        prevBadgeCountRef.current = badgeCount;
    }, [badgeCount]);

    return (
        <>
            <ConfettiEffect
                trigger={showConfetti}
                onComplete={() => setShowConfetti(false)}
            />

            <TooltipProvider>
                <Tooltip>
                    <TooltipTrigger asChild>
                        <button
                            className={cn(
                                "flex items-center gap-1.5 rounded-full px-3 py-1.5 text-sm font-medium transition-all",
                                streak > 0
                                    ? "bg-gradient-to-r from-orange-500/10 to-red-500/10 text-orange-600 dark:from-orange-500/20 dark:to-red-500/20 dark:text-orange-400"
                                    : "bg-muted text-muted-foreground"
                            )}
                        >
                            <Flame
                                className={cn(
                                    "h-4 w-4",
                                    streak > 0 && "animate-pulse text-orange-500"
                                )}
                            />
                            <span>{streak}</span>
                        </button>
                    </TooltipTrigger>
                    <TooltipContent
                        side="bottom"
                        className="w-64 p-0"
                    >
                        <div className="p-3">
                            <div className="mb-2 flex items-center justify-between">
                                <span className="text-xs font-medium text-muted-foreground">
                                    Current Streak
                                </span>
                                <span className="text-lg font-bold">
                                    🔥 {streak} {streak === 1 ? "day" : "days"}
                                </span>
                            </div>
                            <div className="mb-3 flex items-center justify-between text-xs text-muted-foreground">
                                <span>Best streak</span>
                                <span className="font-medium">
                                    🏆 {longestStreak} days
                                </span>
                            </div>

                            {earnedBadges.length > 0 && (
                                <>
                                    <div className="mb-1.5 border-t pt-2 text-xs font-medium text-muted-foreground">
                                        Badges Earned ({earnedBadges.length})
                                    </div>
                                    <div className="flex flex-wrap gap-1.5">
                                        {earnedBadges.map((badge) => (
                                            <span
                                                key={badge.id}
                                                className="inline-flex items-center gap-1 rounded-full bg-muted px-2 py-0.5 text-xs text-[#000000]"
                                                title={badge.description}
                                            >
                                                {badge.icon} {badge.name}
                                            </span>
                                        ))}
                                    </div>
                                </>
                            )}

                            {streak === 0 && (
                                <p className="text-xs text-muted-foreground italic">
                                    Add a transaction to start your streak!
                                </p>
                            )}
                        </div>
                    </TooltipContent>
                </Tooltip>
            </TooltipProvider>
        </>
    );
}
