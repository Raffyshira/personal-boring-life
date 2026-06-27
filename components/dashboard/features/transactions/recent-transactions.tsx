"use client";

import React, { useState } from "react";
import { TransactionDialog } from "./transaction-dialog";
import { TransactionDetailsDialog } from "./transaction-details-dialog";
import { getTransactionColumns } from "./transaction-columns";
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
import { IconArrowRight } from "@tabler/icons-react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardHeader,
  CardTitle,
  CardContent,
  CardDescription,
} from "@/components/ui/card";

type RecentTransactionsProps = {
  transactions: any[] | null;
  accounts: any[];
  categories: any[];
};

export function RecentTransactions({
  transactions,
  accounts,
  categories,
}: RecentTransactionsProps) {
  const [editingTransaction, setEditingTransaction] = useState<any | null>(
    null
  );
  const [viewingTransaction, setViewingTransaction] = useState<any | null>(
    null
  );

  // Only take the top 5 recent transactions
  const data = React.useMemo(
    () => (transactions || []).slice(0, 4),
    [transactions]
  );

  const columns = React.useMemo(
    () =>
      getTransactionColumns({
        onView: setViewingTransaction,
        onEdit: setEditingTransaction,
      }),
    []
  );

  const table = useReactTable({
    data,
    columns,
    getCoreRowModel: getCoreRowModel(),
  });

  return (
    <Card className="relative flex h-full flex-col rounded-none border-none bg-background p-0 shadow-none ring-0 before:rounded-none md:mt-auto">
      {editingTransaction && (
        <TransactionDialog
          accounts={accounts}
          categories={categories}
          transactionToEdit={editingTransaction}
          open={!!editingTransaction}
          onOpenChange={(open) => {
            if (!open) setEditingTransaction(null);
          }}
        />
      )}

      <TransactionDetailsDialog
        viewingTransaction={viewingTransaction}
        onClose={() => setViewingTransaction(null)}
      />
      <CardHeader>
        <CardTitle>Transaksi Terbaru</CardTitle>
        <CardDescription>
          Aktivitas terbaru dalam transaksi Anda.
        </CardDescription>
      </CardHeader>

      <CardContent className="flex-1 overflow-hidden px-0">
        {!transactions || transactions.length === 0 ? (
          <div className="flex min-h-[420px] items-center justify-center text-center text-muted-foreground">
            <p className="font-medium">
              Belum ada transaksi. Klik “Tambahkan Transaksi” untuk memulai.
            </p>
          </div>
        ) : (
          <>
            <div className="overflow-hidden mask-b-from-50% mask-b-to-100% px-2">
              <Table>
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
                        className="h-24 text-center font-bold"
                      >
                        No results found.
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </div>
            <div className="absolute inset-x-0 bottom-0 flex h-1/6 items-center justify-center bg-background mask-t-from-30%">
              <Button
                className="relative"
                variant="ghost"
                render={<a href="/dashboard/transactions" />}
              >
                Lihat Semua
                <IconArrowRight aria-hidden="true" />
              </Button>
            </div>
          </>
        )}
      </CardContent>
    </Card>
  );
}
