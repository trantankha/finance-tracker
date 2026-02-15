import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/axios";

export interface SankeyNode {
    id: string;
}

export interface SankeyLink {
    source: string;
    target: string;
    value: number;
}

export interface CashFlowResponse {
    nodes: SankeyNode[];
    links: SankeyLink[];
}

export interface BurnRatePoint {
    day: number;
    spend: number;
}

export interface FinancialTrendItem {
    category: string;
    current: number;
    previous: number;
    percent_change: number;
}

export const useCashFlow = () => {
    return useQuery({
        queryKey: ["analytics", "cash-flow"],
        queryFn: async () => {
            const { data } = await api.get<CashFlowResponse>("/analytics/cash-flow");
            return data;
        },
    });
};

export const useFinancialTrends = () => {
    return useQuery({
        queryKey: ["analytics", "trends"],
        queryFn: async () => {
            const { data } = await api.get<FinancialTrendItem[]>("/analytics/trends");
            return data;
        },
    });
};

export const useBurnRate = () => {
    return useQuery({
        queryKey: ["analytics", "burn-rate"],
        queryFn: async () => {
            const { data } = await api.get<BurnRatePoint[]>("/analytics/burn-rate");
            return data;
        },
    });
};

export interface AnalyticsSummaryResponse {
    summary: {
        total_income: number;
        total_expenses: number;
        balance: number;
    };
    category_breakdown: any[];
    monthly_trend: any[];
}

export const useAnalyticsSummary = () => {
    return useQuery({
        queryKey: ["analytics", "summary"],
        queryFn: async () => {
            const { data } = await api.get<AnalyticsSummaryResponse>("/analytics");
            return data;
        },
    });
};
