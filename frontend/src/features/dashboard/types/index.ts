export interface SummaryStats {
    total_income: number;
    total_expenses: number;
    balance: number;
}

export interface CategoryBreakdownItem {
    category_name: string;
    amount: number;
    percentage: number;
    color?: string;
}

export interface MonthlyTrendItem {
    month: string;
    income: number;
    expense: number;
}

export interface AnalyticsResponse {
    summary: SummaryStats;
    category_breakdown: CategoryBreakdownItem[];
    monthly_trend: MonthlyTrendItem[];
}
