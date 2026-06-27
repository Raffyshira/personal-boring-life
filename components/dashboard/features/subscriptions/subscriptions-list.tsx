"use client";

import React, { useState } from "react";
import { getSubscriptionColumns } from "./subscription-columns";
import { SubscriptionDialog } from "./subscription-dialog";
import { deleteSubscription } from "@/app/actions/subscription";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  useReactTable,
  getCoreRowModel,
  flexRender,
} from "@tanstack/react-table";
import { Card, CardContent, CardFrame } from "@/components/ui/card";
import { toastManager } from "@/components/ui/toast";

type SubscriptionsListProps = {
  subscriptions: any[];
  accounts: any[];
  categories: any[];
};

export function SubscriptionsList({
  subscriptions,
  accounts,
  categories,
}: SubscriptionsListProps) {
  const [editingSubscription, setEditingSubscription] = useState<any | null>(
    null
  );

  const handleDelete = async (subscription: any) => {
    if (!confirm(`Hapus langganan ${subscription.name}?`)) return;

    const res = await deleteSubscription(subscription.id);
    if (res.error) {
      toastManager.add({
        title: "Error",
        description: res.error,
        type: "error",
      });
    } else {
      toastManager.add({
        title: "Sukses",
        description: "Langganan berhasil dihapus.",
        type: "success",
      });
    }
  };

  const columns = React.useMemo(
    () =>
      getSubscriptionColumns({
        onEdit: setEditingSubscription,
        onDelete: handleDelete,
      }),
    []
  );

  const table = useReactTable({
    data: subscriptions || [],
    columns,
    getCoreRowModel: getCoreRowModel(),
  });

  return (
    <CardFrame>
      {editingSubscription && (
        <SubscriptionDialog
          accounts={accounts}
          categories={categories}
          subscriptionToEdit={editingSubscription}
          open={!!editingSubscription}
          onOpenChange={(open) => {
            if (!open) setEditingSubscription(null);
          }}
        />
      )}

      <div className="p-0">
        <Table variant="card">
          <TableHeader>
            {table.getHeaderGroups().map((headerGroup) => (
              <TableRow key={headerGroup.id}>
                {headerGroup.headers.map((header) => (
                  <TableHead key={header.id}>
                    {header.isPlaceholder
                      ? null
                      : flexRender(
                          header.column.columnDef.header,
                          header.getContext()
                        )}
                  </TableHead>
                ))}
              </TableRow>
            ))}
          </TableHeader>
          <TableBody>
            {table.getRowModel().rows?.length ? (
              table.getRowModel().rows.map((row) => (
                <TableRow
                  key={row.id}
                  className="group transition-colors hover:bg-muted/50"
                >
                  {row.getVisibleCells().map((cell) => (
                    <TableCell key={cell.id}>
                      {flexRender(
                        cell.column.columnDef.cell,
                        cell.getContext()
                      )}
                    </TableCell>
                  ))}
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell
                  colSpan={columns.length}
                  className="h-24 text-center text-muted-foreground"
                >
                  Belum ada langganan.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
    </CardFrame>
  );
}
