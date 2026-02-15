"use client";

import { Button } from "@/components/ui/button";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { ScanLine, Upload, Loader2, CheckCircle2, AlertCircle, Camera, X } from "lucide-react";
import { useState, useRef, useCallback } from "react";
import { useScanReceipt, ReceiptScanResult } from "../api/use-scan-receipt";
import { useCreateTransaction } from "../api/use-transactions";
import { useCategories } from "@/features/categories/api/use-categories";
import { toast } from "sonner";

type DialogStep = "upload" | "scanning" | "review";

export function ScanReceiptDialog() {
    const [open, setOpen] = useState(false);
    const [step, setStep] = useState<DialogStep>("upload");
    const [selectedFile, setSelectedFile] = useState<File | null>(null);
    const [previewUrl, setPreviewUrl] = useState<string | null>(null);
    const [scanResult, setScanResult] = useState<ReceiptScanResult | null>(null);

    // Editable fields for review step
    const [editAmount, setEditAmount] = useState("");
    const [editDescription, setEditDescription] = useState("");
    const [editDate, setEditDate] = useState("");
    const [editType, setEditType] = useState<"income" | "expense">("expense");
    const [editCategoryId, setEditCategoryId] = useState("");

    const fileInputRef = useRef<HTMLInputElement>(null);
    const { mutateAsync: scanReceipt, isPending: isScanning } = useScanReceipt();
    const { mutateAsync: createTransaction, isPending: isSaving } = useCreateTransaction();
    const { data: categories } = useCategories();

    const resetDialog = useCallback(() => {
        setStep("upload");
        setSelectedFile(null);
        setPreviewUrl(null);
        setScanResult(null);
        setEditAmount("");
        setEditDescription("");
        setEditDate("");
        setEditType("expense");
        setEditCategoryId("");
    }, []);

    const handleOpenChange = (isOpen: boolean) => {
        setOpen(isOpen);
        if (!isOpen) resetDialog();
    };

    const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        // Validate file type
        if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
            toast.error("Please select a JPEG, PNG, or WebP image.");
            return;
        }

        // Validate file size (10MB)
        if (file.size > 10 * 1024 * 1024) {
            toast.error("File too large. Maximum size is 10MB.");
            return;
        }

        setSelectedFile(file);
        setPreviewUrl(URL.createObjectURL(file));
    };

    const handleScan = async () => {
        if (!selectedFile) return;

        setStep("scanning");
        try {
            const result = await scanReceipt(selectedFile);
            setScanResult(result);

            // Pre-fill editable fields
            setEditAmount(result.amount?.toString() ?? "");
            setEditDescription(result.description ?? result.merchant ?? "");
            setEditDate(result.date ?? new Date().toISOString().split("T")[0]);
            setEditType("expense");

            setStep("review");
        } catch (error) {
            toast.error("Failed to scan receipt. Please try again.");
            console.error(error);
            setStep("upload");
        }
    };

    const handleSaveTransaction = async () => {
        if (!editAmount || !editDescription || !editDate) {
            toast.error("Please fill in all required fields.");
            return;
        }

        try {
            await createTransaction({
                amount: parseFloat(editAmount),
                description: editDescription,
                date: new Date(editDate).toISOString(),
                type: editType,
                category_id: editCategoryId || undefined,
            });
            toast.success("Transaction created from receipt!");
            setOpen(false);
            resetDialog();
        } catch (error) {
            toast.error("Failed to save transaction.");
            console.error(error);
        }
    };

    const handleDragOver = (e: React.DragEvent) => {
        e.preventDefault();
        e.stopPropagation();
    };

    const handleDrop = (e: React.DragEvent) => {
        e.preventDefault();
        e.stopPropagation();
        const file = e.dataTransfer.files?.[0];
        if (file) {
            const fakeEvent = {
                target: { files: [file] },
            } as unknown as React.ChangeEvent<HTMLInputElement>;
            handleFileSelect(fakeEvent);
        }
    };

    return (
        <Dialog open={open} onOpenChange={handleOpenChange}>
            <DialogTrigger asChild>
                <Button variant="outline" className="border-emerald-200 text-emerald-700 hover:bg-emerald-50 hover:text-emerald-800">
                    <ScanLine className="mr-2 h-4 w-4" />
                    Scan Receipt
                </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[520px]">
                <DialogHeader>
                    <DialogTitle className="flex items-center gap-2">
                        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-emerald-500 to-teal-600 text-white">
                            <ScanLine className="h-4 w-4" />
                        </div>
                        {step === "upload" && "Scan Receipt"}
                        {step === "scanning" && "Analyzing Receipt..."}
                        {step === "review" && "Review & Save"}
                    </DialogTitle>
                    <DialogDescription>
                        {step === "upload" && "Upload a receipt photo and we'll extract the transaction details automatically."}
                        {step === "scanning" && "Our AI is reading your receipt. This usually takes a few seconds."}
                        {step === "review" && "Review the extracted data below. Edit anything that doesn't look right."}
                    </DialogDescription>
                </DialogHeader>

                {/* STEP 1: Upload */}
                {step === "upload" && (
                    <div className="space-y-4">
                        {!selectedFile ? (
                            <div
                                className="group relative cursor-pointer rounded-xl border-2 border-dashed border-slate-200 bg-slate-50/50 p-8 text-center transition-all duration-200 hover:border-emerald-400 hover:bg-emerald-50/30"
                                onClick={() => fileInputRef.current?.click()}
                                onDragOver={handleDragOver}
                                onDrop={handleDrop}
                            >
                                <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-gradient-to-br from-emerald-100 to-teal-100 transition-transform duration-200 group-hover:scale-110">
                                    <Upload className="h-6 w-6 text-emerald-600" />
                                </div>
                                <p className="text-sm font-medium text-slate-700">
                                    Drop your receipt here or click to browse
                                </p>
                                <p className="mt-1 text-xs text-slate-500">
                                    Supports JPEG, PNG, WebP • Max 10MB
                                </p>
                                <input
                                    ref={fileInputRef}
                                    type="file"
                                    accept="image/jpeg,image/png,image/webp"
                                    capture="environment"
                                    className="hidden"
                                    onChange={handleFileSelect}
                                />
                            </div>
                        ) : (
                            <div className="space-y-3">
                                <div className="relative overflow-hidden rounded-xl border border-slate-200">
                                    {previewUrl && (
                                        <img
                                            src={previewUrl}
                                            alt="Receipt preview"
                                            className="h-48 w-full object-contain bg-slate-50"
                                        />
                                    )}
                                    <Button
                                        variant="ghost"
                                        size="sm"
                                        className="absolute right-2 top-2 h-7 w-7 rounded-full bg-black/50 p-0 text-white hover:bg-black/70"
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            setSelectedFile(null);
                                            setPreviewUrl(null);
                                        }}
                                    >
                                        <X className="h-3 w-3" />
                                    </Button>
                                </div>
                                <div className="flex items-center gap-2 rounded-lg bg-emerald-50 px-3 py-2">
                                    <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                                    <span className="text-sm text-emerald-700 font-medium truncate">{selectedFile.name}</span>
                                    <span className="ml-auto text-xs text-emerald-500">
                                        {(selectedFile.size / 1024).toFixed(0)} KB
                                    </span>
                                </div>
                            </div>
                        )}

                        <div className="flex items-center gap-2">
                            <Button
                                variant="outline"
                                size="sm"
                                className="flex-1"
                                onClick={() => fileInputRef.current?.click()}
                            >
                                <Camera className="mr-2 h-4 w-4" />
                                Take Photo
                            </Button>
                        </div>

                        <DialogFooter>
                            <Button
                                onClick={handleScan}
                                disabled={!selectedFile}
                                className="w-full bg-gradient-to-r from-emerald-600 to-teal-600 text-white hover:from-emerald-700 hover:to-teal-700"
                            >
                                <ScanLine className="mr-2 h-4 w-4" />
                                Scan Receipt
                            </Button>
                        </DialogFooter>
                    </div>
                )}

                {/* STEP 2: Scanning */}
                {step === "scanning" && (
                    <div className="flex flex-col items-center justify-center py-12 space-y-6">
                        <div className="relative">
                            <div className="h-20 w-20 rounded-full bg-gradient-to-br from-emerald-100 to-teal-100 flex items-center justify-center">
                                <Loader2 className="h-10 w-10 text-emerald-600 animate-spin" />
                            </div>
                            <div className="absolute -inset-2 rounded-full border-2 border-emerald-200 animate-pulse" />
                        </div>
                        <div className="text-center space-y-1">
                            <p className="font-medium text-slate-700">Analyzing your receipt...</p>
                            <p className="text-sm text-slate-500">Extracting date, amount, and merchant</p>
                        </div>
                    </div>
                )}

                {/* STEP 3: Review */}
                {step === "review" && scanResult && (
                    <div className="space-y-4">
                        {/* Confidence indicator */}
                        <div className={`flex items-center gap-2 rounded-lg px-3 py-2 ${scanResult.confidence >= 0.7
                                ? "bg-emerald-50 text-emerald-700"
                                : scanResult.confidence >= 0.4
                                    ? "bg-amber-50 text-amber-700"
                                    : "bg-red-50 text-red-700"
                            }`}>
                            {scanResult.confidence >= 0.7 ? (
                                <CheckCircle2 className="h-4 w-4" />
                            ) : (
                                <AlertCircle className="h-4 w-4" />
                            )}
                            <span className="text-sm font-medium">
                                {scanResult.confidence >= 0.7
                                    ? "High confidence extraction"
                                    : scanResult.confidence >= 0.4
                                        ? "Medium confidence — please verify"
                                        : "Low confidence — please review carefully"}
                            </span>
                            <span className="ml-auto text-xs opacity-75">
                                {Math.round(scanResult.confidence * 100)}%
                            </span>
                        </div>

                        {/* Editable fields */}
                        <div className="space-y-3">
                            <div className="space-y-1.5">
                                <Label htmlFor="scan-type" className="text-sm font-medium">Type</Label>
                                <Select value={editType} onValueChange={(v) => setEditType(v as "income" | "expense")}>
                                    <SelectTrigger id="scan-type">
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="expense">Expense</SelectItem>
                                        <SelectItem value="income">Income</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>

                            <div className="space-y-1.5">
                                <Label htmlFor="scan-description" className="text-sm font-medium">Description</Label>
                                <Input
                                    id="scan-description"
                                    value={editDescription}
                                    onChange={(e) => setEditDescription(e.target.value)}
                                    placeholder="e.g. Groceries at Vinmart"
                                />
                            </div>

                            <div className="grid grid-cols-2 gap-3">
                                <div className="space-y-1.5">
                                    <Label htmlFor="scan-amount" className="text-sm font-medium">Amount</Label>
                                    <Input
                                        id="scan-amount"
                                        type="number"
                                        step="0.01"
                                        value={editAmount}
                                        onChange={(e) => setEditAmount(e.target.value)}
                                        placeholder="0.00"
                                    />
                                </div>
                                <div className="space-y-1.5">
                                    <Label htmlFor="scan-date" className="text-sm font-medium">Date</Label>
                                    <Input
                                        id="scan-date"
                                        type="date"
                                        value={editDate}
                                        onChange={(e) => setEditDate(e.target.value)}
                                    />
                                </div>
                            </div>

                            <div className="space-y-1.5">
                                <Label htmlFor="scan-category" className="text-sm font-medium">Category</Label>
                                <Select value={editCategoryId} onValueChange={setEditCategoryId}>
                                    <SelectTrigger id="scan-category">
                                        <SelectValue placeholder="Select category" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {categories?.map((category) => (
                                            <SelectItem key={category.id} value={category.id}>
                                                {category.name}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>
                        </div>

                        <DialogFooter className="gap-2 sm:gap-0">
                            <Button
                                variant="outline"
                                onClick={() => {
                                    resetDialog();
                                    setStep("upload");
                                }}
                            >
                                Scan Another
                            </Button>
                            <Button
                                onClick={handleSaveTransaction}
                                disabled={isSaving || !editAmount || !editDescription}
                                className="bg-gradient-to-r from-emerald-600 to-teal-600 text-white hover:from-emerald-700 hover:to-teal-700"
                            >
                                {isSaving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                                Save Transaction
                            </Button>
                        </DialogFooter>
                    </div>
                )}
            </DialogContent>
        </Dialog>
    );
}
