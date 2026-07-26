"use client";

import React, { useState, useEffect, useTransition } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  Search,
  ChevronLeft,
  ChevronRight,
  Download,
  X,
  TrashIcon,
} from "lucide-react";
import { TransactionDialog } from "./transaction-dialog";
import { Badge } from "@/components/ui/badge";
import { TransactionDetailsDialog } from "./transaction-details-dialog";
import { getTransactionColumns } from "./transaction-columns";
import { TransactionFilters, FilterState } from "./transaction-filters";
import {
  bulkDeleteTransactions,
  exportTransactionsData,
} from "@/app/actions/transaction";
import { GlobalActionButtons } from "@/components/dashboard/shared/actions-button";
import { toastManager } from "@/components/ui/toast";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  Select,
  SelectItem,
  SelectPopup,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  useReactTable,
  getCoreRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  getFilteredRowModel,
  flexRender,
  SortingState,
} from "@tanstack/react-table";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "../../../ui/input-group";
import { Label } from "@/components/ui/label";
import { CardFrame } from "@/components/ui/card";
import { Tooltip, TooltipTrigger } from "@/components/ui/tooltip";

type TransactionsListProps = {
  transactions: any[] | null;
  accounts: any[];
  categories: any[];
  totalCount?: number;
};

export function TransactionsList({
  transactions,
  accounts,
  categories,
  totalCount = 0,
}: TransactionsListProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [isPending, startTransition] = useTransition();
  const [sorting, setSorting] = useState<SortingState>([]);
  const [rowSelection, setRowSelection] = useState({});
  const [filters, setFilters] = useState<FilterState>({
    datePreset: searchParams.get("datePreset") || "all",
    dateRange: searchParams.get("dateFrom")
      ? {
          from: new Date(searchParams.get("dateFrom")!),
          to: searchParams.get("dateTo")
            ? new Date(searchParams.get("dateTo")!)
            : undefined,
        }
      : undefined,
    categories: searchParams.get("categories")
      ? searchParams.get("categories")!.split(",")
      : [],
    accounts: searchParams.get("accounts")
      ? searchParams.get("accounts")!.split(",")
      : [],
  });

  const [pagination, setPagination] = useState({
    pageIndex: searchParams.get("page")
      ? parseInt(searchParams.get("page")!) - 1
      : 0,
    pageSize: searchParams.get("pageSize")
      ? parseInt(searchParams.get("pageSize")!)
      : 10,
  });

  const [globalFilter, setGlobalFilter] = useState(
    searchParams.get("search") || ""
  );
  const [searchTerm, setSearchTerm] = useState(globalFilter);

  useEffect(() => {
    const timer = setTimeout(() => setGlobalFilter(searchTerm), 300);
    return () => clearTimeout(timer);
  }, [searchTerm]);

  const [typeFilter, setTypeFilter] = useState<string>(
    searchParams.get("type") || "all"
  );
  const [editingTransaction, setEditingTransaction] = useState<any | null>(
    null
  );
  const [viewingTransaction, setViewingTransaction] = useState<any | null>(
    null
  );
  const [isDeleting, setIsDeleting] = useState(false);
  const [isExporting, setIsExporting] = useState(false);

  const columnFilters = React.useMemo(
    () => (typeFilter === "all" ? [] : [{ id: "type", value: typeFilter }]),
    [typeFilter]
  );

  const data = React.useMemo(() => transactions || [], [transactions]);

  // Sync to URL
  useEffect(() => {
    const params = new URLSearchParams(searchParams.toString());

    // Pagination
    params.set("page", (pagination.pageIndex + 1).toString());
    params.set("pageSize", pagination.pageSize.toString());

    // Search
    if (globalFilter) params.set("search", globalFilter);
    else params.delete("search");

    // Type
    if (typeFilter !== "all") params.set("type", typeFilter);
    else params.delete("type");

    // Dates
    if (filters.datePreset !== "all")
      params.set("datePreset", filters.datePreset);
    else params.delete("datePreset");

    if (filters.dateRange?.from) {
      // Normalize timezone issues by formatting as YYYY-MM-DD
      params.set("dateFrom", filters.dateRange.from.toISOString());
      if (filters.dateRange.to) {
        params.set("dateTo", filters.dateRange.to.toISOString());
      } else {
        params.delete("dateTo");
      }
    } else {
      params.delete("dateFrom");
      params.delete("dateTo");
    }

    // Categories
    if (filters.categories.length > 0)
      params.set("categories", filters.categories.join(","));
    else params.delete("categories");

    // Accounts
    if (filters.accounts.length > 0)
      params.set("accounts", filters.accounts.join(","));
    else params.delete("accounts");

    // Prevent fetching if custom date range is only half-selected
    if (
      filters.datePreset === "custom" &&
      filters.dateRange?.from &&
      !filters.dateRange?.to
    ) {
      return;
    }

    // Only push if the URL actually changed to prevent infinite loops
    const newQueryString = params.toString();
    if (newQueryString !== searchParams.toString()) {
      startTransition(() => {
        router.push(`?${newQueryString}`);
      });
    }
  }, [pagination, globalFilter, typeFilter, filters, router, searchParams]);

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
    pageCount: Math.ceil(totalCount / pagination.pageSize),
    getCoreRowModel: getCoreRowModel(),
    onSortingChange: setSorting,
    onGlobalFilterChange: setGlobalFilter,
    onPaginationChange: setPagination,
    manualPagination: true,
    manualFiltering: true,
    enableRowSelection: true,
    onRowSelectionChange: setRowSelection,
    state: {
      sorting,
      globalFilter,
      columnFilters,
      rowSelection,
      pagination,
    },
  });

  const selectedCount = Object.keys(rowSelection).length;

  const handleBulkDelete = async () => {
    if (
      !confirm(
        `Are you sure you want to delete ${selectedCount} selected transaction(s)?`
      )
    )
      return;

    setIsDeleting(true);
    const selectedIds = Object.keys(rowSelection).map((index) => {
      // rowSelection keys are the row indices in the table
      return table.getRowModel().rowsById[index].original.id;
    });

    const res = await bulkDeleteTransactions(selectedIds);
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
        description: `${selectedCount} transaction(s) deleted.`,
        type: "success",
      });
      setRowSelection({});
    }
  };

  const handleExport = async () => {
    setIsExporting(true);

    try {
      const res = await exportTransactionsData({
        search: globalFilter || undefined,
        type: typeFilter === "all" ? undefined : typeFilter,
        dateFrom: filters.dateRange?.from?.toISOString(),
        dateTo: filters.dateRange?.to?.toISOString(),
        categories:
          filters.categories.length > 0 ? filters.categories : undefined,
        accounts: filters.accounts.length > 0 ? filters.accounts : undefined,
      });

      if (res.error || !res.data) {
        toastManager.add({
          title: "Error",
          description: "Gagal mengambil data untuk export",
          type: "error",
        });
        setIsExporting(false);
        return;
      }

      const exportData = res.data;

      const { default: jsPDF } = await import("jspdf");
      const { default: autoTable } = await import("jspdf-autotable");

      const doc = new jsPDF();
      doc.setFontSize(16);
      doc.text("Laporan Transaksi", 14, 15);
      doc.setFontSize(10);
      doc.text(`Dicetak pada: ${new Date().toLocaleString("id-ID")}`, 14, 22);

      autoTable(doc, {
        startY: 30,
        head: [["Tanggal", "Tipe", "Kategori", "Akun", "Catatan", "Jumlah"]],
        body: exportData.map((t: any) => [
          t.date?.split("T")[0] || "-",
          t.type === "income"
            ? "Pemasukan"
            : t.type === "expense"
              ? "Pengeluaran"
              : "Transfer",
          t.category?.name || "-",
          t.account?.name || "-",
          t.notes || "-",
          new Intl.NumberFormat("id-ID", {
            style: "currency",
            currency: "IDR",
            minimumFractionDigits: 0,
          }).format(t.amount),
        ]),
        theme: "striped",
        headStyles: { fillColor: [15, 23, 42] },
      });

      doc.save(`Laporan_Transaksi_${new Date().getTime()}.pdf`);
    } catch (error) {
      console.error(error);
      toastManager.add({
        title: "Error",
        description: "Terjadi kesalahan saat membuat PDF",
        type: "error",
      });
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <div className="mt-4 flex flex-col gap-4 md:mt-auto">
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

      <Card className="flex flex-col gap-4 p-4">
        <div className="flex items-center justify-between">
          <div className="flex flex-col gap-1">
            <h1 className="text-2xl leading-tight font-semibold">Transaksi</h1>
            <p className="text-base text-muted-foreground">
              Kelola dan lihat semua transaksi Anda.
            </p>
          </div>
          <GlobalActionButtons
            accounts={accounts}
            categories={categories}
            hideAddAccount
          />
        </div>

        <div className="flex flex-col gap-4 sm:flex-row">
          <InputGroup className="flex-1">
            <InputGroupInput
              placeholder="Search notes, category, or account..."
              value={searchTerm ?? ""}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="bg-background pl-9"
            />
            <InputGroupAddon align="inline-start">
              <Search />
            </InputGroupAddon>
          </InputGroup>

          <div className="flex w-full gap-2 sm:w-auto">
            <TransactionFilters
              accounts={accounts}
              categories={categories}
              filters={filters}
              onFiltersChange={setFilters}
            />

            <Select
              value={typeFilter}
              onValueChange={(val: any) => setTypeFilter(val)}
            >
              <SelectTrigger className="w-full bg-background sm:w-[150px]">
                <span className="flex-1 truncate text-left capitalize">
                  {typeFilter === "all" ? "All Types" : typeFilter}
                </span>
              </SelectTrigger>
              <SelectPopup alignItemWithTrigger={false}>
                <SelectItem value="all">All Types</SelectItem>
                <SelectItem value="income">Income</SelectItem>
                <SelectItem value="expense">Expense</SelectItem>
                <SelectItem value="transfer">Transfer</SelectItem>
              </SelectPopup>
            </Select>

            <Button
              variant="outline"
              size="icon"
              onClick={handleExport}
              disabled={isExporting}
              className="shrink-0"
              title="Export to PDF"
            >
              <Download
                className={`h-4 w-4 ${isExporting ? "animate-bounce" : ""}`}
              />
            </Button>

            {selectedCount > 0 && (
              <Button
                variant="destructive"
                onClick={handleBulkDelete}
                disabled={isDeleting}
                className="shrink-0 gap-2"
              >
                <TrashIcon className="h-4 w-4" />
                <span className="hidden sm:inline">
                  Delete Selected ({selectedCount})
                </span>
              </Button>
            )}
          </div>
        </div>
      </Card>

      <div className="flex-1 overflow-hidden pt-0">
        {!transactions || transactions.length === 0 ? (
          <div className="flex min-h-[200px] items-center justify-center rounded-base border-2 border-dashed border-border p-6 text-muted-foreground">
            <p className="font-bold">
              No transactions yet. Click "Add Transaction" to get started.
            </p>
          </div>
        ) : (
          <>
            <CardFrame
              className={`overflow-hidden transition-opacity duration-200 ${
                isPending ? "pointer-events-none opacity-50" : "opacity-100"
              }`}
            >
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
                        className="h-24 text-center"
                      >
                        Tidak ditemukan hasil.
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </CardFrame>
            <div className="mt-4 flex items-center justify-between px-4">
              <div className="hidden flex-1 text-sm text-muted-foreground lg:flex">
                {table.getFilteredSelectedRowModel().rows.length} of{" "}
                {table.getFilteredRowModel().rows.length} row(s) selected.
              </div>
              <div className="flex w-full items-center gap-8 lg:w-fit">
                <div className="hidden items-center gap-2 lg:flex">
                  <Label
                    htmlFor="rows-per-page"
                    className="text-sm font-medium"
                  >
                    Rows per page
                  </Label>
                  <Select
                    value={`${table.getState().pagination.pageSize}`}
                    onValueChange={(value) => {
                      table.setPageSize(Number(value));
                    }}
                  >
                    <SelectTrigger
                      size="sm"
                      className="w-20"
                      id="rows-per-page"
                    >
                      <SelectValue
                        placeholder={table.getState().pagination.pageSize}
                      />
                    </SelectTrigger>
                    <SelectPopup alignItemWithTrigger={false}>
                      {[10, 20, 30, 40, 50].map((pageSize) => (
                        <SelectItem key={pageSize} value={`${pageSize}`}>
                          {pageSize}
                        </SelectItem>
                      ))}
                    </SelectPopup>
                  </Select>
                </div>
                <div className="flex w-fit items-center justify-center text-sm font-medium">
                  Page {table.getState().pagination.pageIndex + 1} of{" "}
                  {table.getPageCount()}
                </div>
                <div className="ml-auto flex items-center gap-2 lg:ml-0">
                  <Button
                    variant="outline"
                    className="hidden h-8 w-8 p-0 lg:flex"
                    onClick={() => table.setPageIndex(0)}
                    disabled={!table.getCanPreviousPage()}
                  >
                    <span className="sr-only">Go to first page</span>
                    <ChevronLeft />
                  </Button>
                  <Button
                    variant="outline"
                    className="size-8"
                    size="icon"
                    onClick={() => table.previousPage()}
                    disabled={!table.getCanPreviousPage()}
                  >
                    <span className="sr-only">Go to previous page</span>
                    <ChevronLeft />
                  </Button>
                  <Button
                    variant="outline"
                    className="size-8"
                    size="icon"
                    onClick={() => table.nextPage()}
                    disabled={!table.getCanNextPage()}
                  >
                    <span className="sr-only">Go to next page</span>
                    <ChevronRight />
                  </Button>
                  <Button
                    variant="outline"
                    className="hidden size-8 lg:flex"
                    size="icon"
                    onClick={() => table.setPageIndex(table.getPageCount() - 1)}
                    disabled={!table.getCanNextPage()}
                  >
                    <span className="sr-only">Go to last page</span>
                    <ChevronRight />
                  </Button>
                </div>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
