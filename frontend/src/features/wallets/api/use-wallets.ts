import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/axios";

// --- Types ---

export interface Wallet {
    id: string;
    user_id: string;
    name: string;
    type: "CASH" | "BANK" | "CREDIT" | "SAVINGS" | "INVESTMENT";
    balance: number;
    currency: string;
    is_excluded: boolean;
    icon: string;
    color: string;
    created_at: string;
}

interface WalletCreate {
    name: string;
    type: Wallet["type"];
    balance?: number;
    currency?: string;
    is_excluded?: boolean;
    icon?: string;
    color?: string;
}

interface TransferRequest {
    from_wallet_id: string;
    to_wallet_id: string;
    amount: number;
    description?: string;
}

interface TransferResponse {
    from_wallet: Wallet;
    to_wallet: Wallet;
    amount: number;
    transfer_id: string;
}

interface NetWorthResponse {
    total_assets: number;
    total_liabilities: number;
    net_worth: number;
    wallets: Wallet[];
}

// --- Hooks ---

export const useWallets = () => {
    return useQuery({
        queryKey: ["wallets"],
        queryFn: async (): Promise<Wallet[]> => {
            const res = await api.get<Wallet[]>("/wallets");
            return res.data;
        },
    });
};

export const useNetWorth = () => {
    return useQuery({
        queryKey: ["wallets", "net-worth"],
        queryFn: async (): Promise<NetWorthResponse> => {
            const res = await api.get<NetWorthResponse>("/wallets/net-worth");
            return res.data;
        },
    });
};

export const useCreateWallet = () => {
    const qc = useQueryClient();
    return useMutation({
        mutationFn: async (data: WalletCreate): Promise<Wallet> => {
            const res = await api.post<Wallet>("/wallets", data);
            return res.data;
        },
        onSuccess: () => {
            qc.invalidateQueries({ queryKey: ["wallets"] });
        },
    });
};

export const useDeleteWallet = () => {
    const qc = useQueryClient();
    return useMutation({
        mutationFn: async (id: string): Promise<void> => {
            await api.delete(`/wallets/${id}`);
        },
        onSuccess: () => {
            qc.invalidateQueries({ queryKey: ["wallets"] });
        },
    });
};

export const useTransfer = () => {
    const qc = useQueryClient();
    return useMutation({
        mutationFn: async (data: TransferRequest): Promise<TransferResponse> => {
            const res = await api.post<TransferResponse>("/wallets/transfer", data);
            return res.data;
        },
        onSuccess: () => {
            qc.invalidateQueries({ queryKey: ["wallets"] });
            qc.invalidateQueries({ queryKey: ["transactions"] });
        },
    });
};
