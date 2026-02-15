import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/axios";
import { AnalyticsResponse } from "../types";

export const useAnalytics = () => {
    return useQuery({
        queryKey: ["analytics"],
        queryFn: async () => {
            const { data } = await api.get<AnalyticsResponse>("/analytics/");
            return data;
        },
    });
};
