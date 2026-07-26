"use client";

import React from "react";
import { formatRupiah } from "@/lib/utils";
import { ArrowUpDown, EllipsisVertical, TrashIcon } from "lucide-react";
import { ColumnDef } from "@tanstack/react-table";
import { deleteTransaction } from "@/app/actions/transaction";
import { ConfirmDeleteDialog } from "@/components/dashboard/shared/confirm-delete-dialog";

import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Menu,
  MenuGroup,
  MenuGroupLabel,
  MenuItem,
  MenuPopup,
  MenuSeparator,
  MenuTrigger,
} from "@/components/ui/menu";
import { toastManager } from "@/components/ui/toast";
import {
  IconDots,
  IconEdit,
  IconEye,
  IconListDetails,
} from "@tabler/icons-react";

type GetColumnsProps = {
  onView: (transaction: any) => void;
  onEdit: (transaction: any) => void;
};

export function getTransactionColumns({
  onView,
  onEdit,
}: GetColumnsProps): ColumnDef<any>[] {
  return [
    {
      id: "select",
      header: ({ table }) => (
        <div className="flex h-full items-center pl-2">
          <Checkbox
            checked={table.getIsAllPageRowsSelected()}
            indeterminate={
              !table.getIsAllPageRowsSelected() &&
              table.getIsSomePageRowsSelected()
            }
            onCheckedChange={(value) =>
              table.toggleAllPageRowsSelected(!!value)
            }
            aria-label="Select all"
          />
        </div>
      ),
      cell: ({ row }) => (
        <div className="flex h-full items-center pl-2">
          <Checkbox
            checked={row.getIsSelected()}
            onCheckedChange={(value) => row.toggleSelected(!!value)}
            aria-label="Select row"
          />
        </div>
      ),
      enableSorting: false,
      enableHiding: false,
    },
    {
      id: "details",
      header: () => <div className="text-foreground">Nama</div>,
      cell: ({ row }) => {
        const t = row.original;
        return (
          <div>
            <p className="text-base font-bold">
              {t.type === "transfer"
                ? "Transfer"
                : t.category?.name || "Uncategorized"}
            </p>
            <p className="text-sm font-medium text-muted-foreground">
              {t.type === "transfer"
                ? `${t.account?.name} → ${t.to_account?.name}`
                : t.account?.name}
              {t.notes && ` • ${t.notes}`}
            </p>
            <p className="mt-1 text-xs font-bold text-muted-foreground sm:hidden">
              {(() => {
                const dateStr = t.date.split("T")[0];
                const [year, month, day] = dateStr.split("-").map(Number);
                const localDate = new Date(year, month - 1, day);
                return localDate.toLocaleDateString("id-ID", {
                  day: "numeric",
                  month: "long",
                  year: "numeric",
                });
              })()}
            </p>
          </div>
        );
      },
      accessorFn: (row) =>
        `${row.category?.name || ""} ${row.account?.name || ""} ${
          row.to_account?.name || ""
        } ${row.notes || ""} ${row.type === "transfer" ? "Transfer" : ""}`,
      enableSorting: false,
    },
    {
      accessorKey: "type",
      header: () => <div className="text-foreground">Jenis Transaksi</div>,
      cell: ({ row }) => {
        const t = row.original;
        return (
          <div>
            <div>
              {t.type === "income" ? (
                <Badge variant="outline">
                  <span
                    aria-hidden="true"
                    className="size-1.5 rounded-full bg-emerald-500"
                  />
                  Income
                </Badge>
              ) : t.type === "expense" ? (
                <Badge variant="outline">
                  <span
                    aria-hidden="true"
                    className="size-1.5 rounded-full bg-red-500"
                  />
                  Expense
                </Badge>
              ) : (
                <Badge variant="outline">
                  <span
                    aria-hidden="true"
                    className="size-1.5 rounded-full bg-amber-500"
                  />
                  Transfer
                </Badge>
              )}
            </div>
          </div>
        );
      },
      filterFn: (row, id, value) => {
        if (value === "all") return true;
        return row.original.type === value;
      },
      enableSorting: false,
    },
    {
      accessorKey: "date",
      header: ({ column }) => {
        return (
          <Button
            variant="ghost"
            className="hidden px-0 hover:bg-transparent sm:flex"
          >
            Tanggal Transaksi
          </Button>
        );
      },
      cell: ({ row }) => {
        return (
          <div className="hidden font-medium sm:block">
            {(() => {
              const dateStr = row.original.date.split("T")[0];
              const [year, month, day] = dateStr.split("-").map(Number);
              const localDate = new Date(year, month - 1, day);
              return localDate.toLocaleDateString("id-ID", {
                day: "2-digit",
                month: "long",
                year: "numeric",
              });
            })()}
          </div>
        );
      },
      enableGlobalFilter: false,
    },
    {
      accessorKey: "amount",
      header: ({ column }) => {
        return (
          <div className="flex justify-end pr-4">
            <Button variant="ghost" className="px-0 hover:bg-transparent">
              Jumlah Transaksi
            </Button>
          </div>
        );
      },
      cell: ({ row }) => {
        const t = row.original;
        return (
          <div className="pr-4 text-right">
            <p
              className={`text-base ${
                t.type === "expense"
                  ? "text-red-500"
                  : t.type === "income"
                    ? "text-green-600"
                    : "text-amber-500"
              }`}
            >
              {t.type === "expense" ? "-" : t.type === "income" ? "+" : ""}{" "}
              {formatRupiah(t.amount)}
            </p>
          </div>
        );
      },
      enableGlobalFilter: false,
    },
    {
      id: "actions",
      cell: ({ row }) => {
        const t = row.original;
        // eslint-disable-next-line react-hooks/rules-of-hooks
        const [isDeleting, setIsDeleting] = React.useState(false);
        // eslint-disable-next-line react-hooks/rules-of-hooks
        const [showDeleteDialog, setShowDeleteDialog] = React.useState(false);

        return (
          <div className="flex justify-end pl-2">
            <ConfirmDeleteDialog
              open={showDeleteDialog}
              title="Hapus Transaksi ?"
              description={`Apakah kamu yakin ingin menghapus transaksi ${t.category?.name} ini?`}
              onOpenChange={setShowDeleteDialog}
              isDeleting={isDeleting}
              onConfirm={async () => {
                setIsDeleting(true);
                const res = await deleteTransaction(t.id);
                setIsDeleting(false);
                if (res.error) {
                  toastManager.add({
                    title: "Error",
                    description: res.error,
                    type: "error",
                  });
                } else {
                  toastManager.add({
                    title: "Success",
                    description: "Transaction deleted successfully!",
                    type: "success",
                  });
                  setShowDeleteDialog(false);
                }
              }}
            />
            <Menu>
              <MenuTrigger
                render={
                  <Button
                    variant="ghost"
                    className="flex size-8 text-foreground data-[state=open]:bg-muted"
                    size="icon"
                  />
                }
              >
                <IconDots stroke={2} />
                <span className="sr-only">Open menu</span>
              </MenuTrigger>
              <MenuPopup align="end">
                <MenuGroup>
                  <MenuGroupLabel>Actions</MenuGroupLabel>
                  <MenuItem onClick={() => onView(t)}>
                    <IconListDetails aria-hidden="true" />
                    Details
                  </MenuItem>
                  <MenuItem onClick={() => onEdit(t)}>
                    <IconEdit aria-hidden="true" />
                    Edit
                  </MenuItem>
                  <MenuSeparator />

                  <MenuItem
                    variant="destructive"
                    onClick={() => setShowDeleteDialog(true)}
                  >
                    <TrashIcon aria-hidden="true" />
                    Delete
                  </MenuItem>
                </MenuGroup>
              </MenuPopup>
            </Menu>
          </div>
        );
      },
    },
  ];
}
