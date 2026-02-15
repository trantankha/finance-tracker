import { useMutation } from "@tanstack/react-query";
import { api } from "@/lib/axios";

interface ChatRequest {
    message: string;
}

interface ChatResponse {
    reply: string;
    data_context: Record<string, unknown> | null;
}

export const useChatWithAdvisor = () => {
    return useMutation({
        mutationFn: async (data: ChatRequest): Promise<ChatResponse> => {
            const response = await api.post<ChatResponse>("/advisor/chat", data);
            return response.data;
        },
    });
};
