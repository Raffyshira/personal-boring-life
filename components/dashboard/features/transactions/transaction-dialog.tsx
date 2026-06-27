"use client";

import * as React from "react";
import { useForm } from "@tanstack/react-form";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { createClient } from "@/utils/supabase/client";

import { Plus, CalendarIcon } from "lucide-react";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectItem,
  SelectPopup,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Calendar } from "@/components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { format, parseISO, subDays } from "date-fns";
import { cn } from "@/lib/utils";
import { addTransaction, updateTransaction } from "@/app/actions/transaction";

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
} from "../../../ui/dialog";
import { Spinner } from "../../../ui/spinner";
import { useMediaQuery } from "@/hooks/use-media-query";
import {
  Drawer,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerPanel,
  DrawerPopup,
  DrawerTitle,
  DrawerTrigger,
} from "../../../ui/drawer";
import { toastManager } from "@/components/ui/toast";
import { IconPlus } from "@tabler/icons-react";

const transactionSchema = z.object({
  type: z.enum(["income", "expense", "transfer"]),
  amount: z.number().min(1, "Amount must be greater than 0"),
  account_id: z.string().min(1, "Please select an account"),
  to_account_id: z.string(),
  category_id: z.string(),
  date: z.string().min(1, "Date is required"),
  notes: z.string(),
  proof_url: z.string().optional(),
});

type Props = {
  accounts: any[];
  categories: any[];
  transactionToEdit?: any;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  showTrigger?: boolean;
};

export function TransactionDialog({
  accounts,
  categories,
  transactionToEdit,
  open: controlledOpen,
  onOpenChange: setControlledOpen,
  showTrigger = true,
}: Props) {
  const [internalOpen, setInternalOpen] = React.useState(false);
  const isMobile = useMediaQuery("max-md");
  const supabase = createClient();
  const [file, setFile] = React.useState<File | null>(null);

  const open = controlledOpen !== undefined ? controlledOpen : internalOpen;
  const setOpen = setControlledOpen || setInternalOpen;
  const isEditing = !!transactionToEdit;

  const form = useForm({
    defaultValues: {
      type: (transactionToEdit?.type || "expense") as
        | "income"
        | "expense"
        | "transfer",
      amount: transactionToEdit?.amount || 0,
      account_id:
        transactionToEdit?.account_id ||
        (accounts.length > 0 ? accounts[0].id : ""),
      to_account_id: transactionToEdit?.to_account_id || "",
      category_id: transactionToEdit?.category_id || "",
      date: transactionToEdit?.date
        ? new Date(transactionToEdit.date).toISOString().split("T")[0]
        : new Date().toISOString().split("T")[0],
      notes: transactionToEdit?.notes || "",
    },
    validators: {
      onChange: transactionSchema,
    },
    onSubmit: async ({ value }) => {
      // Validate transfer logic
      if (value.type === "transfer" && !value.to_account_id) {
        toastManager.add({
          title: "Warning!",
          description: "Transfer must have a destination account",
          type: "warning",
        });
        return;
      }

      // Handle file upload
      let proof_url = transactionToEdit?.proof_url || null;
      let uploadedFileName: string | null = null;

      if (file) {
        const fileExt = file.name.split(".").pop();
        const fileName = `${Date.now()}-${Math.random().toString(36).substring(7)}.${fileExt}`;
        uploadedFileName = fileName;
        const { error: uploadError } = await supabase.storage
          .from("transaction_proofs")
          .upload(fileName, file);

        if (uploadError) {
          toastManager.add({
            title: "Error",
            description: "Failed to upload proof",
            type: "error",
          });
          return;
        }

        const {
          data: { publicUrl },
        } = supabase.storage.from("transaction_proofs").getPublicUrl(fileName);

        proof_url = publicUrl;
      }

      const submitData = { ...value, proof_url };

      const result = isEditing
        ? await updateTransaction(transactionToEdit.id, submitData)
        : await addTransaction(submitData);

      if (result.error) {
        if (uploadedFileName) {
          await supabase.storage.from("transaction_proofs").remove([uploadedFileName]);
        }
        toastManager.add({
          title: "Error",
          description: result.error,
          type: "error",
        });
      } else {
        toastManager.add({
          title: "Success",
          description: isEditing
            ? "Transaction updated successfully!"
            : "Transaction added successfully!",
          type: "success",
        });

        if (result.warning) {
          setTimeout(() => {
            toastManager.add({
              title: "Over Budget!",
              description: result.warning,
              type: "warning",
            });
          }, 300);
        }

        setOpen(false);
        setFile(null);
        form.reset();
      }
    },
  });

  // --- REUSABLE BLOCKS ---

  const FormFieldsContext = (
    <div className="flex flex-col gap-6 overflow-y-auto">
      {/* Type */}
      <form.Field
        name="type"
        children={(field) => (
          <div className="flex flex-col gap-2">
            <Label htmlFor="type-expense">Type</Label>
            <Select
              id="type-expense"
              value={field.state.value}
              onValueChange={(val) =>
                field.handleChange(
                  (val || "expense") as "income" | "expense" | "transfer"
                )
              }
            >
              <SelectTrigger className="capitalize">
                <SelectValue placeholder="Select type" />
              </SelectTrigger>
              <SelectPopup alignItemWithTrigger={false} className="capitalize">
                <SelectItem value="expense">Expense</SelectItem>
                <SelectItem value="income">Income</SelectItem>
                <SelectItem value="transfer">Transfer</SelectItem>
              </SelectPopup>
            </Select>
          </div>
        )}
      />

      {/* Amount */}
      <form.Field
        name="amount"
        children={(field) => (
          <div className="flex flex-col gap-2">
            <Label htmlFor="amount">Amount (Rp)</Label>
            <Input
              id="amount"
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
              placeholder="50.000"
            />
            {field.state.meta.errors && field.state.meta.errors.length > 0 && (
              <p className="text-sm font-bold text-red-500">
                {field.state.meta.errors
                  .map((e: any) =>
                    typeof e === "string" ? e : e?.message || "Invalid value"
                  )
                  .join(", ")}
              </p>
            )}
          </div>
        )}
      />

      {/* From Account */}
      <form.Field
        name="account_id"
        children={(field) => (
          <div className="flex flex-col gap-2">
            <Label htmlFor="account-id">
              {form.getFieldValue("type") === "transfer"
                ? "From Account"
                : "Account"}
            </Label>
            <Select
              id="account-id"
              value={field.state.value}
              onValueChange={(val) => field.handleChange(val || "")}
            >
              <SelectTrigger
                className={
                  !field.state.value ? "font-normal text-muted-foreground" : ""
                }
              >
                <span className="flex-1 truncate text-left">
                  {field.state.value
                    ? accounts.find((a) => a.id === field.state.value)?.name ||
                      field.state.value
                    : "Select account"}
                </span>
              </SelectTrigger>
              <SelectPopup alignItemWithTrigger={false}>
                {accounts.map((acc) => (
                  <SelectItem key={acc.id} value={acc.id}>
                    {acc.name}
                  </SelectItem>
                ))}
              </SelectPopup>
            </Select>
          </div>
        )}
      />

      {/* To Account (Only for Transfer) */}
      <form.Subscribe
        selector={(state) => state.values.type}
        children={(type) =>
          type === "transfer" ? (
            <form.Field
              name="to_account_id"
              children={(field) => (
                <div className="flex flex-col gap-2">
                  <Label htmlFor="to-account-id">To Account</Label>
                  <Select
                    id="to-account-id"
                    value={field.state.value || ""}
                    onValueChange={(val) => field.handleChange(val || "")}
                  >
                    <SelectTrigger
                      className={
                        !field.state.value
                          ? "font-normal text-muted-foreground"
                          : ""
                      }
                    >
                      <span className="flex-1 truncate text-left">
                        {field.state.value
                          ? accounts.find((a) => a.id === field.state.value)
                              ?.name || field.state.value
                          : "Select destination"}
                      </span>
                    </SelectTrigger>
                    <SelectPopup alignItemWithTrigger={false}>
                      {accounts.map((acc) => (
                        <SelectItem key={acc.id} value={acc.id}>
                          {acc.name}
                        </SelectItem>
                      ))}
                    </SelectPopup>
                  </Select>
                </div>
              )}
            />
          ) : null
        }
      />

      {/* Category (Not for Transfer) */}
      <form.Subscribe
        selector={(state) => state.values.type}
        children={(type) =>
          type !== "transfer" && type !== "income" ? (
            <form.Field
              name="category_id"
              children={(field) => (
                <div className="flex flex-col gap-2">
                  <Label htmlFor="category-id">Category</Label>
                  <Select
                    id="category-id"
                    value={field.state.value || ""}
                    onValueChange={(val) => field.handleChange(val || "")}
                  >
                    <SelectTrigger
                      className={
                        !field.state.value
                          ? "font-normal text-muted-foreground"
                          : ""
                      }
                    >
                      <span className="flex-1 truncate text-left">
                        {field.state.value
                          ? (() => {
                              const selected = categories.find((c) => c.id === field.state.value);
                              if (!selected) return field.state.value;
                              const parent = categories.find(c => c.id === selected.parent_id);
                              return parent ? `${parent.name} - ${selected.name}` : selected.name;
                            })()
                          : "Select category"}
                      </span>
                    </SelectTrigger>
                    <SelectPopup alignItemWithTrigger={false}>
                      {categories
                        .filter((cat) => cat.type === type && !cat.parent_id)
                        .map((parentCat) => (
                          <React.Fragment key={parentCat.id}>
                            <SelectItem value={parentCat.id}>
                              {parentCat.name}
                            </SelectItem>
                            {categories
                              .filter((c) => c.type === type && c.parent_id === parentCat.id)
                              .map((childCat) => (
                                <SelectItem key={childCat.id} value={childCat.id} className="pl-6 text-muted-foreground">
                                  ↳ {childCat.name}
                                </SelectItem>
                              ))}
                          </React.Fragment>
                        ))}
                    </SelectPopup>
                  </Select>
                </div>
              )}
            />
          ) : null
        }
      />

      {/* Date */}
      <form.Field
        name="date"
        children={(field) => {
          const dateValue = field.state.value
            ? parseISO(field.state.value)
            : undefined;
          return (
            <div className="flex flex-col gap-2">
              <Label htmlFor="date-id">Date</Label>
              <Popover>
                <PopoverTrigger
                  id="date-id"
                  render={
                    <Button
                      className={cn(
                        "flex w-full items-center justify-start placeholder:text-muted-foreground disabled:cursor-not-allowed disabled:opacity-50",
                        !field.state.value && "text-muted-foreground"
                      )}
                      variant="outline"
                    />
                  }
                >
                  <CalendarIcon className="h-4 w-4 opacity-50" />
                  {dateValue ? (
                    format(dateValue, "PPP")
                  ) : (
                    <span>Pick a date</span>
                  )}
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                  <div className="flex gap-2 border-b p-3">
                    <Button
                      variant="outline"
                      size="sm"
                      className="flex-1"
                      type="button"
                      onClick={() => field.handleChange(format(new Date(), "yyyy-MM-dd"))}
                    >
                      Hari Ini
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      className="flex-1"
                      type="button"
                      onClick={() => field.handleChange(format(subDays(new Date(), 1), "yyyy-MM-dd"))}
                    >
                      Kemarin
                    </Button>
                  </div>
                  <Calendar
                    mode="single"
                    selected={dateValue}
                    onSelect={(date) => {
                      if (date) {
                        field.handleChange(format(date, "yyyy-MM-dd"));
                      }
                    }}
                  />
                </PopoverContent>
              </Popover>
            </div>
          );
        }}
      />

      {/* Notes */}
      <form.Field
        name="notes"
        children={(field) => (
          <div className="flex flex-col gap-2">
            <Label htmlFor="notes-id">Notes (Optional)</Label>
            <Input
              id="notes-id"
              type="text"
              value={field.state.value || ""}
              onChange={(e) => field.handleChange(e.target.value)}
              placeholder="Makan siang..."
            />
          </div>
        )}
      />

      {/* Proof Image Upload */}
      <div className="flex flex-col gap-2">
        <Label htmlFor="proof-upload">Proof Image (Optional)</Label>
        <Input
          id="proof-upload"
          type="file"
          accept="image/*"
          onChange={(e) => {
            if (e.target.files && e.target.files[0]) {
              setFile(e.target.files[0]);
            } else {
              setFile(null);
            }
          }}
        />
        {(file || transactionToEdit?.proof_url) && (
          <div className="mt-2 flex flex-col items-start gap-2">
            <span className="truncate text-sm text-muted-foreground">
              {file ? `Selected: ${file.name}` : "Proof image already uploaded"}
            </span>
            {file ? (
              <img src={URL.createObjectURL(file)} alt="Preview" className="h-32 w-auto rounded-md object-cover border" />
            ) : transactionToEdit?.proof_url ? (
              <img src={transactionToEdit.proof_url} alt="Preview" className="h-32 w-auto rounded-md object-cover border" />
            ) : null}
          </div>
        )}
      </div>
    </div>
  );

  const FormSubmitButton = (
    <form.Subscribe
      selector={(state) => [state.canSubmit, state.isSubmitting]}
      children={([canSubmit, isSubmitting]) => (
        <Button
          type="submit"
          disabled={!canSubmit || isSubmitting}
          className="w-full md:w-auto"
        >
          {isSubmitting ? (
            <>
              <Spinner />
              Saving...
            </>
          ) : (
            "Save Transaction"
          )}
        </Button>
      )}
    />
  );

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    e.stopPropagation();
    form.handleSubmit();
  };

  // --- RENDER ---

  if (isMobile) {
    return (
      <Drawer open={open} onOpenChange={setOpen}>
        {showTrigger && !isEditing && (
          <DrawerTrigger render={<Button size="icon-sm" variant="outline" />}>
            <Plus className="h-4 w-4" />
          </DrawerTrigger>
        )}
        <DrawerPopup showBar>
          <DrawerHeader>
            <DrawerTitle>
              {isEditing ? "Edit Transaction" : "New Transaction"}
            </DrawerTitle>
            <DrawerDescription>
              {isEditing
                ? "Update your transaction details."
                : "Record a new income, expense, or transfer."}
            </DrawerDescription>
          </DrawerHeader>
          <form onSubmit={handleFormSubmit} className="contents">
            <DrawerPanel> {FormFieldsContext}</DrawerPanel>
            <DrawerFooter>{FormSubmitButton}</DrawerFooter>
          </form>
        </DrawerPopup>
      </Drawer>
    );
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      {showTrigger && !isEditing && (
        <DialogTrigger render={<Button />}>
          <IconPlus aria-hidden="true" />
          <span>Transaction</span>
        </DialogTrigger>
      )}
      <DialogContent>
        <DialogHeader>
          <DialogTitle className="text-2xl">
            {isEditing ? "Edit Transaction" : "New Transaction"}
          </DialogTitle>
          <DialogDescription className="-mt-1 font-bold">
            {isEditing
              ? "Update your transaction details."
              : "Record a new income, expense, or transfer."}
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleFormSubmit} className="contents">
          <DialogPanel>{FormFieldsContext}</DialogPanel>
          <DialogFooter className="flex justify-end gap-3.5">
            <DialogClose render={<Button variant="ghost" />}>
              Cancel
            </DialogClose>
            {FormSubmitButton}
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
