"use client";

import React from "react";
import { formatRupiah } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogPanel,
  DialogTitle,
} from "@/components/ui/dialog";

type TransactionDetailsDialogProps = {
  viewingTransaction: any | null;
  onClose: () => void;
};

export function TransactionDetailsDialog({
  viewingTransaction,
  onClose,
}: TransactionDetailsDialogProps) {
  return (
    <Dialog
      open={!!viewingTransaction}
      onOpenChange={(open) => !open && onClose()}
    >
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Rincian Transaksi</DialogTitle>
        </DialogHeader>
        <DialogPanel>
          {viewingTransaction && (
            <div className="flex flex-col gap-4 text-sm">
              <div className="flex justify-between">
                <span className="font-medium text-muted-foreground">
                  Jenis Transaksi:
                </span>
                <span className="font-semibold capitalize">
                  {viewingTransaction.type}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="font-medium text-muted-foreground">
                  Jumlah:
                </span>
                <span className="font-semibold">
                  {formatRupiah(viewingTransaction.amount)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="font-medium text-muted-foreground">Akun:</span>
                <span className="font-semibold">
                  {viewingTransaction.account?.name}
                </span>
              </div>
              {viewingTransaction.type === "transfer" && (
                <div className="flex justify-between">
                  <span className="font-medium text-muted-foreground">
                    Dari Akun:
                  </span>
                  <span className="font-semibold">
                    {viewingTransaction.to_account?.name}
                  </span>
                </div>
              )}
              {viewingTransaction.type !== "transfer" && (
                <div className="flex justify-between">
                  <span className="font-medium text-muted-foreground">
                    Kategori:
                  </span>
                  <span className="font-semibold">
                    {viewingTransaction.category?.name || "Uncategorized"}
                  </span>
                </div>
              )}
              <div className="flex justify-between">
                <span className="font-medium text-muted-foreground">
                  Tanggal Transaksi:
                </span>
                <span className="font-semibold">
                  {(() => {
                    const dateStr = viewingTransaction.date.split("T")[0];
                    const [year, month, day] = dateStr.split("-").map(Number);
                    const localDate = new Date(year, month - 1, day);
                    return localDate.toLocaleDateString("id-ID", {
                      day: "numeric",
                      month: "long",
                      year: "numeric",
                    });
                  })()}
                </span>
              </div>
              {viewingTransaction.notes && (
                <div className="flex flex-col gap-1">
                  <span className="font-medium text-muted-foreground">
                    Catatan:
                  </span>
                  <span className="rounded-md bg-muted p-3 text-sm">
                    {viewingTransaction.notes}
                  </span>
                </div>
              )}
              {viewingTransaction.proof_url && (
                <div className="mt-2 flex flex-col gap-2">
                  <span className="font-medium text-muted-foreground">
                    Bukti Transaksi (Optional):
                  </span>
                  <div className="overflow-hidden rounded-lg border">
                    <img
                      src={viewingTransaction.proof_url}
                      alt="Proof"
                      className="max-h-64 w-full object-cover"
                      onError={(e) => {
                        (e.target as HTMLImageElement).src =
                          "https://placehold.co/600x400?text=Image+Not+Found";
                      }}
                    />
                  </div>
                  <a
                    href={viewingTransaction.proof_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-right text-xs text-primary hover:underline"
                  >
                    Open original image ↗
                  </a>
                </div>
              )}
            </div>
          )}
        </DialogPanel>
        <DialogFooter className="flex justify-end">
          <DialogClose render={<Button variant="outline" />}>Close</DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
