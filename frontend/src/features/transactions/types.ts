export type TransactionType = "income" | "expense" | "transfer";

export interface Category {
    id: string;
    name: string;
    type: TransactionType;
    icon?: string;
    color?: string;
    is_system_default: boolean;
    user_id?: string;
}

export interface Transaction {
    id: string;
    amount: number;
    description: string;
    date: string;
    category_id?: string;
    category?: Category; // Joined data if available
    user_id: string;
    type: TransactionType;
    wallet_id?: string;
    transfer_id?: string;
    created_at: string;
}
