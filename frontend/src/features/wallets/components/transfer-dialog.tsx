"use client";

import { useState } from "react";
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
import { ArrowDownUp } from "lucide-react";
import { useWallets, useTransfer, Wallet } from "../api/use-wallets";
import { toast } from "sonner";

export function TransferDialog() {
    const [open, setOpen] = useState(false);
    const [fromId, setFromId] = useState("");
    const [toId, setToId] = useState("");
    const [amount, setAmount] = useState("");
    const [description, setDescription] = useState("Transfer");

    const { data: wallets = [] } = useWallets();
    const transfer = useTransfer();

    const formatBalance = (w: Wallet) =>
        new Intl.NumberFormat("en-US", { style: "currency", currency: w.currency }).format(w.balance);

    const handleSubmit = async () => {
        if (!fromId || !toId || !amount) {
            toast.error("Please fill in all fields");
            return;
        }
        if (fromId === toId) {
            toast.error("Cannot transfer to the same wallet");
            return;
        }
        try {
            await transfer.mutateAsync({
                from_wallet_id: fromId,
                to_wallet_id: toId,
                amount: parseFloat(amount),
                description,
            });
            toast.success("Transfer completed!");
            setOpen(false);
            setFromId("");
            setToId("");
            setAmount("");
            setDescription("Transfer");
        } catch {
            toast.error("Transfer failed");
        }
    };

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
                <Button variant="outline" className="gap-2">
                    <ArrowDownUp className="h-4 w-4" />
                    Transfer Funds
                </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[400px]">
                <DialogHeader>
                    <DialogTitle>Transfer Funds</DialogTitle>
                    <DialogDescription>
                        Move money between your wallets instantly.
                    </DialogDescription>
                </DialogHeader>

                <div className="space-y-4 py-4">
                    <div className="space-y-2">
                        <Label>From Account</Label>
                        <Select value={fromId} onValueChange={setFromId}>
                            <SelectTrigger>
                                <SelectValue placeholder="Select source wallet" />
                            </SelectTrigger>
                            <SelectContent>
                                {wallets.map((w) => (
                                    <SelectItem key={w.id} value={w.id}>
                                        {w.name} ({formatBalance(w)})
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </div>

                    <div className="flex justify-center">
                        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10">
                            <ArrowDownUp className="h-4 w-4 text-primary" />
                        </div>
                    </div>

                    <div className="space-y-2">
                        <Label>To Account</Label>
                        <Select value={toId} onValueChange={setToId}>
                            <SelectTrigger>
                                <SelectValue placeholder="Select destination wallet" />
                            </SelectTrigger>
                            <SelectContent>
                                {wallets
                                    .filter((w) => w.id !== fromId)
                                    .map((w) => (
                                        <SelectItem key={w.id} value={w.id}>
                                            {w.name} ({formatBalance(w)})
                                        </SelectItem>
                                    ))}
                            </SelectContent>
                        </Select>
                    </div>

                    <div className="space-y-2">
                        <Label>Amount</Label>
                        <Input
                            type="number"
                            step="0.01"
                            min="0.01"
                            placeholder="0.00"
                            value={amount}
                            onChange={(e) => setAmount(e.target.value)}
                        />
                    </div>

                    <div className="space-y-2">
                        <Label>Description (optional)</Label>
                        <Input
                            placeholder="e.g. ATM Withdrawal"
                            value={description}
                            onChange={(e) => setDescription(e.target.value)}
                        />
                    </div>
                </div>

                <DialogFooter>
                    <Button onClick={handleSubmit} disabled={transfer.isPending}>
                        {transfer.isPending ? "Transferring..." : "Confirm Transfer"}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
