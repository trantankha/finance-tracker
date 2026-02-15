import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/axios";
import { Budget, CreateBudgetDTO, UpdateBudgetDTO } from "../types";
import { toast } from "sonner";
import { AxiosError } from "axios";

export const useBudgets = (month: number, year: number) => {
    return useQuery({
        queryKey: ["budgets", month, year],
        queryFn: async () => {
            const response = await api.get<Budget[]>("/budgets/", {
                params: { month, year },
            });
            return response.data;
        },
    });
};

export const useCreateBudget = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async (data: CreateBudgetDTO) => {
            const response = await api.post<Budget>("/budgets/", data);
            return response.data;
        },
        onSuccess: (_, variables) => {
            toast.success("Budget set successfully");
            queryClient.invalidateQueries({ queryKey: ["budgets", variables.month, variables.year] });
        },
        onError: (error) => {
            const message = (error instanceof AxiosError) ? error.response?.data?.detail : "Failed to create budget";
            toast.error(message || "Failed to create budget");
        },
    });
};

export const useUpdateBudget = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async ({ id, data }: { id: string; data: UpdateBudgetDTO }) => {
            const response = await api.put<Budget>(`/budgets/${id}`, data);
            return response.data;
        },
        onSuccess: (data) => {
            toast.success("Budget updated");
            queryClient.invalidateQueries({ queryKey: ["budgets", data.month, data.year] });
        },
        onError: () => {
            toast.error("Failed to update budget");
        },
    });
};

export const useDeleteBudget = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async (id: string) => {
            await api.delete(`/budgets/${id}`);
            return id;
        },
        onSuccess: () => {
            toast.success("Budget removed");
            queryClient.invalidateQueries({ queryKey: ["budgets"] });
        },
        onError: () => {
            toast.error("Failed to delete budget");
        },
    });
};
