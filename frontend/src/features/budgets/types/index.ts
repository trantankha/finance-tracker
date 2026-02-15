import { Category } from "@/features/categories/types";

export interface Budget {
    id: string;
    user_id: string;
    category_id: string;
    amount: number;
    month: number;
    year: number;
    created_at: string;
    category: Category;
    spent: number; // Calculated field from backend
}

export interface CreateBudgetDTO {
    category_id: string;
    amount: number;
    month: number;
    year: number;
}

export interface UpdateBudgetDTO {
    amount: number;
}
