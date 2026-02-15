import { useMutation } from "@tanstack/react-query";
import { api } from "@/lib/axios";

export interface ReceiptScanResult {
    date: string | null;
    amount: number | null;
    merchant: string | null;
    description: string | null;
    raw_text: string;
    confidence: number;
}

export const useScanReceipt = () => {
    return useMutation({
        mutationFn: async (file: File): Promise<ReceiptScanResult> => {
            const formData = new FormData();
            formData.append("file", file);

            const { data } = await api.post<ReceiptScanResult>("/ocr/scan-receipt", formData, {
                headers: {
                    "Content-Type": "multipart/form-data",
                },
            });
            return data;
        },
    });
};
