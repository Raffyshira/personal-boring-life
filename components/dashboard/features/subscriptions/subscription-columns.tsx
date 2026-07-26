"use client";

import { ColumnDef } from "@tanstack/react-table";
import { format } from "date-fns";
import { Button } from "@/components/ui/button";
import { IconEdit, IconTrash } from "@tabler/icons-react";
import { Badge } from "@/components/ui/badge";

import { ConfirmDeleteDialog } from "@/components/dashboard/shared/confirm-delete-dialog";

type SubscriptionColumnProps = {
  onEdit: (subscription: any) => void;
  onDelete: (subscription: any) => void;
};

export const getSubscriptionColumns = ({
  onEdit,
  onDelete,
}: SubscriptionColumnProps): ColumnDef<any>[] => [
  {
    accessorKey: "name",
    header: "Nama Tagihan",
    cell: ({ row }) => {
      const category = row.original.category?.name || "-";
      const isAutoPay = row.original.is_auto_pay;
      return (
        <div className="flex flex-col gap-1">
          <div className="flex items-center gap-2">
            <span className="font-medium">{row.original.name}</span>
            {isAutoPay && <Badge variant="warning">Auto</Badge>}
          </div>
          <span className="text-xs text-muted-foreground">{category}</span>
        </div>
      );
    },
  },
  {
    accessorKey: "amount",
    header: "Jumlah",
    cell: ({ row }) => {
      const amount = parseFloat(row.getValue("amount"));
      const frequency = row.original.frequency || "monthly";
      const formatted = new Intl.NumberFormat("id-ID", {
        style: "currency",
        currency: "IDR",
        minimumFractionDigits: 0,
      }).format(amount);
      const freqLabel =
        frequency === "daily"
          ? "/hari"
          : frequency === "weekly"
            ? "/minggu"
            : frequency === "yearly"
              ? "/thn"
              : "/bln";

      return (
        <div className="flex items-center gap-1">
          <span className="font-medium">{formatted}</span>
          <span className="text-xs text-muted-foreground">{freqLabel}</span>
        </div>
      );
    },
  },
  {
    accessorKey: "account",
    header: "Akun Sumber",
    cell: ({ row }) => {
      return <div>{row.original.account?.name || "-"}</div>;
    },
  },
  {
    accessorKey: "due_date",
    header: "Jatuh Tempo",
    cell: ({ row }) => {
      const dateStr = row.getValue("due_date") as string;
      const date = new Date(dateStr);
      return <div>{format(date, "dd MMM yyyy")}</div>;
    },
  },
  {
    accessorKey: "status",
    header: "Status",
    cell: ({ row }) => {
      const status = row.getValue("status") as string;
      return (
        <Badge variant={status === "active" ? "success" : "destructive"}>
          {status === "active" ? "Aktif" : "Non-Aktif"}
        </Badge>
      );
    },
  },
  {
    id: "actions",
    header: () => <div className="pr-5 text-end">Action</div>,
    cell: ({ row }) => {
      const subscription = row.original;
      return (
        <div className="flex justify-end gap-2">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => onEdit(subscription)}
            title="Edit"
          >
            <IconEdit className="size-4" />
          </Button>
          <ConfirmDeleteDialog
            title="Hapus Tagihan?"
            description="Apakah Anda yakin ingin menghapus tagihan ini? Tindakan ini tidak dapat dibatalkan."
            onConfirm={() => onDelete(subscription)}
            trigger={
              <Button
                variant="ghost"
                size="icon"
                className="text-destructive hover:bg-destructive hover:text-destructive-foreground"
                title="Hapus"
              >
                <IconTrash className="size-4" />
              </Button>
            }
          />
        </div>
      );
    },
  },
];
