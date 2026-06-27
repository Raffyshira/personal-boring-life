"use client";

import React, { useState, useMemo } from "react";
import { formatRupiah } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogPanel,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Spinner } from "@/components/ui/spinner";
import { toastManager } from "@/components/ui/toast";
import { bulkUpsertBudgets } from "@/app/actions/budget";
import { format, subMonths, parse } from "date-fns";

type CloneBudgetDialogProps = {
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  showTrigger?: boolean;
  budgets: any[];
  categories: any[];
  currentPeriod: string; // YYYY-MM
  trigger?: React.ReactElement;
};

export function CloneBudgetDialog({
  budgets,
  categories,
  currentPeriod,
  trigger,
  open: controlledOpen,
  onOpenChange: setControlledOpen,
  showTrigger = true,
}: CloneBudgetDialogProps) {
  const [internalOpen, setInternalOpen] = useState(false);
  const open = controlledOpen !== undefined ? controlledOpen : internalOpen;
  const setOpen = setControlledOpen || setInternalOpen;
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Calculate previous period
  const previousPeriod = useMemo(() => {
    const date = parse(currentPeriod, "yyyy-MM", new Date());
    return format(subMonths(date, 1), "yyyy-MM");
  }, [currentPeriod]);

  // Find budgets from previous period
  const prevBudgets = useMemo(() => {
    return budgets.filter((b) => b.period === previousPeriod);
  }, [budgets, previousPeriod]);

  // Find budgets already set in current period
  const currBudgets = useMemo(() => {
    return budgets.filter((b) => b.period === currentPeriod);
  }, [budgets, currentPeriod]);

  // Default selection: check previous budgets that don't exist in current period yet
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());

  // Initialize selected IDs when dialog opens
  const handleOpenChange = (newOpen: boolean) => {
    setOpen(newOpen);
    if (newOpen) {
      const initialIds = new Set<string>();
      prevBudgets.forEach((pb) => {
        const existsInCurrent = currBudgets.some(
          (cb) => cb.category_id === pb.category_id
        );
        if (!existsInCurrent) {
          initialIds.add(pb.id);
        }
      });
      setSelectedIds(initialIds);
    }
  };

  const toggleSelection = (id: string) => {
    const newSelected = new Set(selectedIds);
    if (newSelected.has(id)) {
      newSelected.delete(id);
    } else {
      newSelected.add(id);
    }
    setSelectedIds(newSelected);
  };

  const toggleAll = () => {
    if (selectedIds.size === prevBudgets.length) {
      setSelectedIds(new Set());
    } else {
      setSelectedIds(new Set(prevBudgets.map((b) => b.id)));
    }
  };

  const handleSubmit = async () => {
    if (selectedIds.size === 0) return;

    setIsSubmitting(true);

    const budgetsToClone = prevBudgets
      .filter((b) => selectedIds.has(b.id))
      .map((b) => ({
        category_id: b.category_id,
        amount: Number(b.amount),
        period: currentPeriod,
      }));

    const result = await bulkUpsertBudgets(budgetsToClone);
    setIsSubmitting(false);

    if (result.error) {
      toastManager.add({
        title: "Error",
        description: result.error,
        type: "error",
      });
    } else {
      toastManager.add({
        title: "Sukses",
        description: `${budgetsToClone.length} budget berhasil disalin!`,
        type: "success",
      });
      setOpen(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      {showTrigger && trigger && <DialogTrigger render={trigger} />}
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Salin Budget Bulan Lalu</DialogTitle>
          <DialogDescription>
            Pilih kategori budget dari bulan sebelumnya ({previousPeriod}) yang
            ingin Anda terapkan di bulan ini ({currentPeriod}).
          </DialogDescription>
        </DialogHeader>

        <DialogPanel className="flex flex-col gap-4">
          {prevBudgets.length === 0 ? (
            <div className="py-6 text-center text-muted-foreground">
              Tidak ada data budget di bulan sebelumnya.
            </div>
          ) : (
            <>
              <div className="flex items-center space-x-2 border-b pb-4">
                <Checkbox
                  id="select-all"
                  checked={
                    selectedIds.size === prevBudgets.length &&
                    prevBudgets.length > 0
                  }
                  onCheckedChange={toggleAll}
                />
                <label
                  htmlFor="select-all"
                  className="cursor-pointer text-sm leading-none font-medium peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                >
                  Pilih Semua Kategori
                </label>
              </div>

              <div className="flex max-h-[40vh] flex-col gap-3 overflow-y-auto pr-2">
                {prevBudgets.map((budget) => {
                  const category = categories.find(
                    (c) => c.id === budget.category_id
                  );
                  const isChecked = selectedIds.has(budget.id);
                  const existsInCurrent = currBudgets.some(
                    (cb) => cb.category_id === budget.category_id
                  );

                  return (
                    <div
                      key={budget.id}
                      className="flex cursor-pointer items-center space-x-3 rounded-md p-2 hover:bg-accent/50"
                      onClick={() => toggleSelection(budget.id)}
                    >
                      <Checkbox
                        id={`budget-${budget.id}`}
                        checked={isChecked}
                        onCheckedChange={() => toggleSelection(budget.id)}
                        onClick={(e) => e.stopPropagation()}
                      />
                      <div className="flex flex-1 items-center justify-between">
                        <label
                          htmlFor={`budget-${budget.id}`}
                          className="flex cursor-pointer flex-col gap-1 text-sm leading-none font-medium"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <span>{category?.name || "Unknown Category"}</span>
                          {existsInCurrent && (
                            <span className="text-[10px] font-normal text-amber-500">
                              Sudah diatur bulan ini (Akan ditimpa)
                            </span>
                          )}
                        </label>
                        <span className="text-sm text-muted-foreground">
                          {formatRupiah(Number(budget.amount))}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </>
          )}
        </DialogPanel>

        <DialogFooter className="flex justify-between sm:justify-end">
          <div className="flex w-full justify-end gap-2">
            <DialogClose render={<Button variant="ghost">Batal</Button>} />
            <Button
              onClick={handleSubmit}
              disabled={
                isSubmitting ||
                selectedIds.size === 0 ||
                prevBudgets.length === 0
              }
            >
              {isSubmitting ? <Spinner className="mr-2" /> : null}
              Salin {selectedIds.size > 0 ? `(${selectedIds.size})` : ""}
            </Button>
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
