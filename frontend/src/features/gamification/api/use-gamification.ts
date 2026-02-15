import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/axios";

interface BadgeDefinition {
    id: string;
    name: string;
    description: string;
    icon: string;
    earned: boolean;
    earned_at: string | null;
}

interface StreakInfo {
    current_streak: number;
    longest_streak: number;
    last_activity_date: string | null;
}

export interface GamificationStatus {
    streak: StreakInfo;
    badges: BadgeDefinition[];
    new_badges: BadgeDefinition[];
}

export const useGamification = () => {
    return useQuery({
        queryKey: ["gamification-status"],
        queryFn: async (): Promise<GamificationStatus> => {
            const response = await api.get<GamificationStatus>("/gamification/status");
            return response.data;
        },
        refetchInterval: 30000, // Refresh every 30s to catch streak updates
    });
};
