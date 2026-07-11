"use client";

import {
  flexRender,
  getCoreRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  getFilteredRowModel,
  type PaginationState,
  type SortingState,
  type ColumnFiltersState,
  useReactTable,
} from "@tanstack/react-table";
import { ChevronDownIcon, ChevronUpIcon } from "lucide-react";
import { useState } from "react";
import { TaskWithRelations } from "@/types/task";
import { useTaskStore } from "@/store/task-store";
import { columns } from "./columns";

import { usePagination } from "@/hooks/use-pagination";
import { cn } from "@/lib/utils";

import { Button } from "@/components/ui/button";
import {
  Pagination,
  PaginationContent,
  PaginationItem,
} from "@/components/ui/pagination";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

import {
  IconTrash,
  IconChevronLeftPipe,
  IconChevronLeft,
  IconChevronRight,
  IconChevronRightPipe,
} from "@tabler/icons-react";

import { Label } from "@/components/ui/label";

type TasksDataTableProps = {
  tasks: TaskWithRelations[];
  projectId?: string;
};

export function TasksDataTable({ tasks }: TasksDataTableProps) {
  const pageSize = 10;
  const [pagination, setPagination] = useState<PaginationState>({
    pageIndex: 0,
    pageSize: pageSize,
  });
  const [sorting, setSorting] = useState<SortingState>([
    {
      desc: false,
      id: "name",
    },
  ]);
  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([]);

  const table = useReactTable({
    columns,
    data: tasks,
    enableSortingRemoval: false,
    getCoreRowModel: getCoreRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    onPaginationChange: setPagination,
    onSortingChange: setSorting,
    onColumnFiltersChange: setColumnFilters,
    state: {
      pagination,
      sorting,
      columnFilters,
    },
  });
  return (
    <div className="space-y-4">
      {table.getFilteredSelectedRowModel().rows.length > 0 && (
        <div className="flex items-center justify-between gap-4 rounded-md border bg-muted/50 p-2 px-4 text-sm">
          <span className="font-medium">
            Item {table.getFilteredSelectedRowModel().rows.length} selected
          </span>
          <Button
            size="sm"
            variant="destructive"
            onClick={() => {
              table.getFilteredSelectedRowModel().rows.forEach((r) => {
                useTaskStore.getState().deleteTask(r.original.id);
              });
              table.toggleAllPageRowsSelected(false);
            }}
          >
            <IconTrash />
            <span>Delete Selected</span>
          </Button>
        </div>
      )}
      <div className="overflow-hidden rounded-md border">
        <Table className="table-fixed">
          <TableHeader className="bg-transparent">
            {table.getHeaderGroups().map((headerGroup) => (
              <TableRow
                className="*:border-border hover:bg-transparent! dark:hover:bg-transparent! [&>:not(:last-child)]:border-r"
                key={headerGroup.id}
              >
                {headerGroup.headers.map((header) => {
                  return (
                    <TableHead
                      className="h-11"
                      key={header.id}
                      style={{ width: `${header.getSize()}px` }}
                    >
                      {header.isPlaceholder ? null : header.column.getCanSort() ? (
                        <div
                          className={cn(
                            "flex h-full cursor-pointer items-center justify-between gap-2 select-none"
                          )}
                          onClick={header.column.getToggleSortingHandler()}
                          onKeyDown={(e) => {
                            if (e.key === "Enter" || e.key === " ") {
                              e.preventDefault();
                              header.column.getToggleSortingHandler()?.(e);
                            }
                          }}
                          tabIndex={0}
                        >
                          {flexRender(
                            header.column.columnDef.header,
                            header.getContext()
                          )}
                          {{
                            asc: (
                              <ChevronUpIcon
                                aria-hidden="true"
                                className="shrink-0 opacity-60"
                                size={16}
                              />
                            ),
                            desc: (
                              <ChevronDownIcon
                                aria-hidden="true"
                                className="shrink-0 opacity-60"
                                size={16}
                              />
                            ),
                          }[header.column.getIsSorted() as string] ?? null}
                        </div>
                      ) : (
                        flexRender(
                          header.column.columnDef.header,
                          header.getContext()
                        )
                      )}
                    </TableHead>
                  );
                })}
              </TableRow>
            ))}
          </TableHeader>
          <TableBody>
            {table.getRowModel().rows?.length ? (
              table.getRowModel().rows.map((row) => (
                <TableRow
                  key={row.id}
                  data-state={row.getIsSelected() && "selected"}
                  className="*:border-border hover:bg-transparent! dark:hover:bg-transparent! [&>:not(:last-child)]:border-r"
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
                  className="h-24 text-center text-muted-foreground italic"
                  colSpan={columns.length}
                >
                  No tasks found.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      <div className="flex items-center justify-between gap-8">
        <div className="flex flex-1 items-center">
          <Label className="mr-2 hidden md:block" htmlFor="results-per-page">
            Rows per page
          </Label>
          <Select
            aria-label="Results per page"
            onValueChange={(value) => {
              table.setPageSize(Number(value));
            }}
            value={table.getState().pagination.pageSize.toString()}
          >
            <SelectTrigger className="min-w-none w-fit" id="results-per-page">
              <SelectValue placeholder="Select number of results" />
            </SelectTrigger>
            <SelectContent>
              {[10, 25, 50, 100].map((pageSize) => (
                <SelectItem key={pageSize} value={pageSize.toString()}>
                  {pageSize}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="flex grow items-center justify-end gap-8 text-sm whitespace-nowrap text-muted-foreground">
          <p
            aria-live="polite"
            className="text-sm whitespace-nowrap text-muted-foreground"
          >
            <span className="text-foreground">
              {table.getState().pagination.pageIndex *
                table.getState().pagination.pageSize +
                1}
              -
              {Math.min(
                Math.max(
                  table.getState().pagination.pageIndex *
                    table.getState().pagination.pageSize +
                    table.getState().pagination.pageSize,
                  0
                ),
                table.getRowCount()
              )}
            </span>{" "}
            of{" "}
            <span className="text-foreground">
              {table.getRowCount().toString()}
            </span>
          </p>
          {table.getPageCount() > 1 && (
            <div>
              <Pagination>
                <PaginationContent>
                  {/* First page button */}
                  <PaginationItem>
                    <Button
                      aria-label="Go to first page"
                      className="disabled:pointer-events-none disabled:opacity-50"
                      disabled={!table.getCanPreviousPage()}
                      onClick={() => table.firstPage()}
                      size="icon"
                      variant="outline"
                    >
                      <IconChevronLeftPipe aria-hidden="true" size={16} />
                    </Button>
                  </PaginationItem>
                  {/* Previous page button */}
                  <PaginationItem>
                    <Button
                      aria-label="Go to previous page"
                      className="disabled:pointer-events-none disabled:opacity-50"
                      disabled={!table.getCanPreviousPage()}
                      onClick={() => table.previousPage()}
                      size="icon"
                      variant="outline"
                    >
                      <IconChevronLeft aria-hidden="true" size={16} />
                    </Button>
                  </PaginationItem>
                  {/* Next page button */}
                  <PaginationItem>
                    <Button
                      aria-label="Go to next page"
                      className="disabled:pointer-events-none disabled:opacity-50"
                      disabled={!table.getCanNextPage()}
                      onClick={() => table.nextPage()}
                      size="icon"
                      variant="outline"
                    >
                      <IconChevronRight aria-hidden="true" size={16} />
                    </Button>
                  </PaginationItem>
                  {/* Last page button */}
                  <PaginationItem>
                    <Button
                      aria-label="Go to last page"
                      className="disabled:pointer-events-none disabled:opacity-50"
                      disabled={!table.getCanNextPage()}
                      onClick={() => table.lastPage()}
                      size="icon"
                      variant="outline"
                    >
                      <IconChevronRightPipe aria-hidden="true" size={16} />
                    </Button>
                  </PaginationItem>
                </PaginationContent>
              </Pagination>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
