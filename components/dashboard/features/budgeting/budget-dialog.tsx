"use client";

import React, { useState } from "react";
import { useForm } from "@tanstack/react-form";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectItem,
  SelectPopup,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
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
import { upsertBudget, deleteBudget } from "@/app/actions/budget";

const budgetSchema = z.object({
  category_id: z.string().min(1, "Silakan pilih kategori"),
  amount: z.number().min(1, "Budget harus lebih dari 0"),
});

type BudgetDialogProps = {
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  showTrigger?: boolean;
  categories: any[];
  period: string; // YYYY-MM
  budgetToEdit?: any;
  trigger?: React.ReactElement;
};

export function BudgetDialog({
  categories,
  period,
  budgetToEdit,
  trigger,
  open: controlledOpen,
  onOpenChange: setControlledOpen,
  showTrigger = true,
}: BudgetDialogProps) {
  const [internalOpen, setInternalOpen] = useState(false);
  const open = controlledOpen !== undefined ? controlledOpen : internalOpen;
  const setOpen = setControlledOpen || setInternalOpen;
  const [isDeleting, setIsDeleting] = useState(false);

  const isEditing = !!budgetToEdit;
  const expenseCategories = categories.filter((c) => c.type === "expense");

  const form = useForm({
    defaultValues: {
      category_id: budgetToEdit?.category_id || "",
      amount: budgetToEdit?.amount || 0,
    },
    validators: {
      onChange: budgetSchema,
    },
    onSubmit: async ({ value }) => {
      const result = await upsertBudget({
        category_id: value.category_id,
        amount: value.amount,
        period,
      });

      if (result.error) {
        toastManager.add({
          title: "Error",
          description: result.error,
          type: "error",
        });
      } else {
        toastManager.add({
          title: "Sukses",
          description: "Budget berhasil disimpan!",
          type: "success",
        });
        setOpen(false);
        form.reset();
      }
    },
  });

  // const handleDelete = async () => {
  //   if (!budgetToEdit?.id) return;
  //   setIsDeleting(true);

  //   const result = await deleteBudget(budgetToEdit.id);
  //   setIsDeleting(false);

  //   if (result.error) {
  //     toastManager.add({
  //       title: "Error",
  //       description: result.error,
  //       type: "error",
  //     });
  //   } else {
  //     toastManager.add({
  //       title: "Sukses",
  //       description: "Budget berhasil dihapus!",
  //       type: "success",
  //     });
  //     setOpen(false);
  //   }
  // };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      {showTrigger && trigger && (
        <DialogTrigger nativeButton={false} render={trigger} />
      )}
      <DialogContent>
        <DialogHeader>
          <DialogTitle>
            {isEditing ? "Edit Budget" : "Tambah Budget"}
          </DialogTitle>
          <DialogDescription>
            Atur batas pengeluaran untuk periode {period}.
          </DialogDescription>
        </DialogHeader>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            form.handleSubmit();
          }}
          className="contents"
        >
          <DialogPanel className="flex flex-col gap-6">
            <form.Field
              name="category_id"
              children={(field) => (
                <div className="flex flex-col gap-2">
                  <Label htmlFor="b-category">Kategori</Label>
                  <Select
                    id="b-category"
                    value={field.state.value}
                    onValueChange={(val) => field.handleChange(val || "")}
                    disabled={isEditing}
                  >
                    <SelectTrigger
                      className={
                        !field.state.value ? "text-muted-foreground" : ""
                      }
                    >
                      <span className="flex-1 truncate text-left">
                        {field.state.value
                          ? categories.find((c) => c.id === field.state.value)
                              ?.name || field.state.value
                          : "Pilih kategori pengeluaran"}
                      </span>
                    </SelectTrigger>
                    <SelectPopup alignItemWithTrigger={false}>
                      {expenseCategories.map((cat) => (
                        <SelectItem key={cat.id} value={cat.id}>
                          {cat.name}
                        </SelectItem>
                      ))}
                    </SelectPopup>
                  </Select>
                  {field.state.meta.errors.length > 0 && (
                    <p className="text-sm font-bold text-destructive">
                      {typeof field.state.meta.errors[0] === "object" &&
                      field.state.meta.errors[0]
                        ? (field.state.meta.errors[0] as any).message ||
                          JSON.stringify(field.state.meta.errors[0])
                        : String(field.state.meta.errors[0])}
                    </p>
                  )}
                </div>
              )}
            />

            <form.Field
              name="amount"
              children={(field) => (
                <div className="flex flex-col gap-2">
                  <Label htmlFor="b-amount">Batas Pengeluaran (Rp)</Label>
                  <Input
                    id="b-amount"
                    type="text"
                    inputMode="numeric"
                    value={
                      field.state.value
                        ? new Intl.NumberFormat("id-ID").format(
                            Number(field.state.value)
                          )
                        : ""
                    }
                    onChange={(e) => {
                      const rawValue = e.target.value.replace(/\D/g, "");
                      field.handleChange(rawValue ? Number(rawValue) : 0);
                    }}
                    placeholder="1.000.000"
                  />
                  {field.state.meta.errors.length > 0 && (
                    <p className="text-sm font-bold text-destructive">
                      {typeof field.state.meta.errors[0] === "object" &&
                      field.state.meta.errors[0]
                        ? (field.state.meta.errors[0] as any).message ||
                          JSON.stringify(field.state.meta.errors[0])
                        : String(field.state.meta.errors[0])}
                    </p>
                  )}
                </div>
              )}
            />
          </DialogPanel>
          <DialogFooter className="flex justify-between sm:justify-end">
            {/* {isEditing ? (
              <Button
                type="button"
                variant="destructive"
                onClick={handleDelete}
                disabled={isDeleting}
              >
                {isDeleting ? <Spinner className="mr-2" /> : null}
                Hapus
              </Button>
            ) : (
              <div /> // spacer
            )} */}
            <div className="flex gap-2">
              <DialogClose render={<Button variant="ghost">Batal</Button>} />
              <form.Subscribe
                selector={(state) => [state.canSubmit, state.isSubmitting]}
                children={([canSubmit, isSubmitting]) => (
                  <Button type="submit" disabled={!canSubmit || isSubmitting}>
                    {isSubmitting ? <Spinner className="mr-2" /> : null}
                    Simpan
                  </Button>
                )}
              />
            </div>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
