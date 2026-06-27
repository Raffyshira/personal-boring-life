"use client";

import React, { useState, useTransition, useEffect } from "react";
import { JobApplication } from "@/types/job-tracker";
import { JobTrackerFormSheet } from "./jobtracker-form-sheet";
import {
  updateJobApplication,
  deleteJobApplication,
} from "@/app/actions/job-tracker";
import { toastManager } from "@/components/ui/toast";
import { Button } from "@/components/ui/button";
import { Plus, Search, ChevronLeft, ChevronRight } from "lucide-react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectPopup,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { CardFrame } from "@/components/ui/card";
import {
  useReactTable,
  getCoreRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  getFilteredRowModel,
  flexRender,
  SortingState,
} from "@tanstack/react-table";
import { getJobTrackerColumns } from "./jobtracker-columns";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@/components/ui/input-group";
import { Label } from "@/components/ui/label";
import { Frame, FrameHeader, FramePanel } from "@/components/ui/frame";

import { useMediaQuery } from "@/hooks/use-media-query";

export default function JobTrackerTable({
  initialData,
}: {
  initialData: JobApplication[];
}) {
  const [items, setItems] = useState(initialData);
  const [isPending, startTransition] = useTransition();
  const [selectedApp, setSelectedApp] = useState<JobApplication | null>(null);
  const [isSheetOpen, setIsSheetOpen] = useState(false);

  // Sync with initialData changes (e.g. after form submit)
  useEffect(() => {
    setItems(initialData);
  }, [initialData]);

  const [sorting, setSorting] = useState<SortingState>([]);
  const [globalFilter, setGlobalFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");

  const isDesktop = useMediaQuery("md");
  const handleStatusChange = (id: string, newStatus: string) => {
    const originalItems = [...items];

    // Optimistic update
    setItems((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, status: newStatus as any } : item
      )
    );

    startTransition(async () => {
      try {
        await updateJobApplication(id, { status: newStatus as any });
        toastManager.add({
          type: "success",
          title: `Status updated to ${newStatus}`,
        });
      } catch (error) {
        toastManager.add({
          type: "error",
          title: "Failed to update status",
        });
        // Revert
        setItems(originalItems);
      }
    });
  };

  const handleDelete = (id: string) => {
    startTransition(async () => {
      try {
        await deleteJobApplication(id);
        toastManager.add({
          type: "success",
          title: "Job application deleted",
        });
        setItems((prev) => prev.filter((item) => item.id !== id));
      } catch (error) {
        toastManager.add({
          type: "error",
          title: "Failed to delete",
        });
      }
    });
  };

  const columns = React.useMemo(
    () =>
      getJobTrackerColumns({
        onEdit: (app) => {
          setSelectedApp(app);
          setIsSheetOpen(true);
        },
        onStatusChange: handleStatusChange,
        onDelete: handleDelete,
      }),
    [items] // Dependency on items to ensure it captures the latest handleStatusChange closure, though typically it's fine
  );

  const columnFilters = React.useMemo(
    () =>
      statusFilter === "all" ? [] : [{ id: "status", value: statusFilter }],
    [statusFilter]
  );

  const table = useReactTable({
    data: items,
    columns,
    getCoreRowModel: getCoreRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    onSortingChange: setSorting,
    onGlobalFilterChange: setGlobalFilter,
    globalFilterFn: "includesString",
    state: {
      sorting,
      globalFilter,
      columnFilters,
    },
    initialState: {
      pagination: {
        pageSize: 10,
      },
    },
  });

  return (
    <div className="flex h-full flex-col gap-4">
      <div className="flex flex-col gap-4 sm:flex-row">
        <div className="w-full sm:w-[180px]">
          <Select
            value={statusFilter}
            onValueChange={(val: any) => setStatusFilter(val)}
          >
            <SelectTrigger className="bg-background">
              <span className="flex-1 truncate text-left capitalize">
                {statusFilter === "all" ? "All Statuses" : statusFilter}
              </span>
            </SelectTrigger>
            <SelectPopup alignItemWithTrigger={false}>
              <SelectItem value="all">All Statuses</SelectItem>
              <SelectItem value="Saved">Saved</SelectItem>
              <SelectItem value="Applied">Applied</SelectItem>
              <SelectItem value="Interviewing">Interviewing</SelectItem>
              <SelectItem value="Offered">Offered</SelectItem>
              <SelectItem value="Accepted">Accepted</SelectItem>
              <SelectItem value="Rejected">Rejected</SelectItem>
            </SelectPopup>
          </Select>
        </div>
        <InputGroup className="flex-1">
          <InputGroupInput
            placeholder="Search company or role..."
            value={globalFilter ?? ""}
            onChange={(e) => setGlobalFilter(e.target.value)}
            className="bg-background pl-9"
          />
          <InputGroupAddon align="inline-start">
            <Search />
          </InputGroupAddon>
        </InputGroup>
      </div>
      <CardFrame className="w-full overflow-hidden">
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
                  No applications found.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </CardFrame>

      {table.getRowModel().rows?.length > 0 && (
        <div className="mt-2 flex items-center justify-between px-4">
          <div className="hidden flex-1 text-sm text-muted-foreground lg:flex">
            Showing {table.getRowModel().rows.length} of{" "}
            {table.getFilteredRowModel().rows.length} applications
          </div>
          <div className="flex w-full items-center gap-8 lg:w-fit">
            <div className="hidden items-center gap-2 lg:flex">
              <Label htmlFor="rows-per-page" className="text-sm font-medium">
                Rows per page
              </Label>
              <Select
                value={`${table.getState().pagination.pageSize}`}
                onValueChange={(value) => {
                  table.setPageSize(Number(value));
                }}
              >
                <SelectTrigger size="sm" className="w-20" id="rows-per-page">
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
      )}

      <JobTrackerFormSheet
        open={isSheetOpen}
        onOpenChange={setIsSheetOpen}
        initialData={selectedApp}
        defaultStatus="Saved"
        onSuccess={() => {}}
      />
    </div>
  );
}
