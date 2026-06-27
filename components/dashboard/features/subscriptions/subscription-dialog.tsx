"use client";

import * as React from "react";
import { useForm } from "@tanstack/react-form";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";

import { CalendarIcon } from "lucide-react";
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
import { format, parseISO } from "date-fns";
import { cn } from "@/lib/utils";
import {
  addSubscription,
  updateSubscription,
} from "@/app/actions/subscription";

import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogPanel,
  DialogTitle,
} from "@/components/ui/dialog";
import { Spinner } from "@/components/ui/spinner";
import { useMediaQuery } from "@/hooks/use-media-query";
import {
  Drawer,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerPanel,
  DrawerPopup,
  DrawerTitle,
} from "@/components/ui/drawer";
import { toastManager } from "@/components/ui/toast";

const subscriptionSchema = z.object({
  name: z.string().min(1, "Nama tagihan wajib diisi"),
  amount: z.number().min(1, "Jumlah harus lebih dari 0"),
  account_id: z.string().min(1, "Pilih akun sumber dana"),
  category_id: z.string().optional(),
  due_date: z.string().min(1, "Tanggal jatuh tempo wajib diisi"),
  status: z.enum(["active", "inactive"]),
  frequency: z.enum(["daily", "weekly", "monthly", "yearly"]).optional(),
  is_auto_pay: z.boolean().optional(),
});

type Props = {
  accounts: any[];
  categories: any[];
  subscriptionToEdit?: any;
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

export function SubscriptionDialog({
  accounts,
  categories,
  subscriptionToEdit,
  open,
  onOpenChange,
}: Props) {
  const isMobile = useMediaQuery("max-md");

  const isEditing = !!subscriptionToEdit;

  const form = useForm({
    defaultValues: {
      name: subscriptionToEdit?.name || "",
      amount: subscriptionToEdit?.amount || 0,
      account_id:
        subscriptionToEdit?.account_id ||
        (accounts.length > 0 ? accounts[0].id : ""),
      category_id: subscriptionToEdit?.category_id || "",
      due_date: subscriptionToEdit?.due_date
        ? new Date(subscriptionToEdit.due_date).toISOString().split("T")[0]
        : new Date().toISOString().split("T")[0],
      status: (subscriptionToEdit?.status || "active") as "active" | "inactive",
      frequency: (subscriptionToEdit?.frequency || "monthly") as
        | "daily"
        | "weekly"
        | "monthly"
        | "yearly",
      is_auto_pay: subscriptionToEdit?.is_auto_pay || false,
    },
    validators: {
      onChange: ({ value }) => {
        const result = subscriptionSchema.safeParse(value);
        if (!result.success) {
          return "Terdapat isian yang belum valid.";
        }
        return undefined;
      },
    },

    onSubmit: async ({ value }) => {
      const submitData = { ...value };

      const result = isEditing
        ? await updateSubscription(subscriptionToEdit.id, submitData)
        : await addSubscription(submitData);

      if (result.error) {
        toastManager.add({
          title: "Error",
          description: result.error,
          type: "error",
        });
      } else {
        toastManager.add({
          title: "Sukses",
          description: isEditing
            ? "Langganan berhasil diperbarui!"
            : "Langganan berhasil ditambahkan!",
          type: "success",
        });
        onOpenChange(false);
        form.reset();
      }
    },
  });

  // Reset form when opened for a new item or closed
  React.useEffect(() => {
    if (open) {
      form.reset();
    }
  }, [open, form, subscriptionToEdit]);

  // --- REUSABLE BLOCKS ---

  const FormFieldsContext = (
    <div className="flex flex-col gap-6 overflow-y-auto py-2 md:px-0 md:py-0">
      {/* Name */}
      <form.Field
        name="name"
        children={(field) => (
          <div className="flex flex-col gap-2">
            <Label htmlFor="sub-name">
              Nama Tagihan (e.g. Netflix, Listrik)
            </Label>
            <Input
              id="sub-name"
              type="text"
              value={field.state.value}
              onChange={(e) => field.handleChange(e.target.value)}
              placeholder="Masukkan nama tagihan"
            />
            {field.state.meta.errors && field.state.meta.errors.length > 0 && (
              <p className="text-sm font-bold text-destructive">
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

      {/* Amount */}
      <form.Field
        name="amount"
        children={(field) => (
          <div className="flex flex-col gap-2">
            <Label htmlFor="sub-amount">Jumlah (Rp)</Label>
            <Input
              id="sub-amount"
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
              placeholder="150.000"
            />
            {field.state.meta.errors && field.state.meta.errors.length > 0 && (
              <p className="text-sm font-bold text-destructive">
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

      {/* Account */}
      <form.Field
        name="account_id"
        children={(field) => (
          <div className="flex flex-col gap-2">
            <Label htmlFor="sub-account">Akun Sumber Dana</Label>
            <Select
              id="sub-account"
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
                    : "Pilih akun"}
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

      {/* Category */}
      <form.Field
        name="category_id"
        children={(field) => (
          <div className="flex flex-col gap-2">
            <Label htmlFor="sub-category">Kategori (Opsional)</Label>
            <Select
              id="sub-category"
              value={field.state.value || ""}
              onValueChange={(val) => field.handleChange(val || "")}
            >
              <SelectTrigger
                className={
                  !field.state.value ? "font-normal text-muted-foreground" : ""
                }
              >
                <span className="flex-1 truncate text-left">
                  {field.state.value
                    ? categories.find((c) => c.id === field.state.value)
                        ?.name || field.state.value
                    : "Pilih kategori"}
                </span>
              </SelectTrigger>
              <SelectPopup alignItemWithTrigger={false}>
                {categories
                  .filter((cat) => cat.type === "expense")
                  .map((cat) => (
                    <SelectItem key={cat.id} value={cat.id}>
                      {cat.name}
                    </SelectItem>
                  ))}
              </SelectPopup>
            </Select>
          </div>
        )}
      />

      {/* Date */}
      <form.Field
        name="due_date"
        children={(field) => {
          const dateValue = field.state.value
            ? parseISO(field.state.value)
            : undefined;
          return (
            <div className="flex flex-col gap-2">
              <Label htmlFor="sub-date">Tanggal Jatuh Tempo Berikutnya</Label>
              <Popover>
                <PopoverTrigger
                  id="sub-date"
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
                    <span>Pilih tanggal</span>
                  )}
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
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

      {/* Frequency */}
      <form.Field
        name="frequency"
        children={(field) => (
          <div className="flex flex-col gap-2">
            <Label htmlFor="sub-frequency">Siklus / Frekuensi</Label>
            <Select
              id="sub-frequency"
              value={field.state.value}
              onValueChange={(val) =>
                field.handleChange(
                  (val || "monthly") as
                    | "daily"
                    | "weekly"
                    | "monthly"
                    | "yearly"
                )
              }
            >
              <SelectTrigger>
                <SelectValue placeholder="Pilih frekuensi" />
              </SelectTrigger>
              <SelectPopup alignItemWithTrigger={false}>
                <SelectItem value="daily">Harian</SelectItem>
                <SelectItem value="weekly">Mingguan</SelectItem>
                <SelectItem value="monthly">Bulanan</SelectItem>
                <SelectItem value="yearly">Tahunan</SelectItem>
              </SelectPopup>
            </Select>
          </div>
        )}
      />

      {/* Auto Pay */}
      <form.Field
        name="is_auto_pay"
        children={(field) => (
          <div className="flex flex-row items-center justify-between rounded-lg border p-3 shadow-sm hover:bg-accent/50 has-data-checked:border-primary/48 has-data-checked:bg-accent/50">
            <div className="space-y-0.5">
              <Label htmlFor="sub-autopay">Auto-Pay</Label>
              <p className="text-[13px] text-muted-foreground">
                Tandai jika tagihan ini otomatis memotong saldo.
              </p>
            </div>
            <Switch
              id="sub-autopay"
              checked={field.state.value}
              onCheckedChange={(checked) => field.handleChange(checked)}
            />
          </div>
        )}
      />

      {/* Status */}
      <form.Field
        name="status"
        children={(field) => (
          <div className="flex flex-col gap-2">
            <Label htmlFor="sub-status">Status</Label>
            <Select
              id="sub-status"
              value={field.state.value}
              onValueChange={(val) =>
                field.handleChange((val || "active") as "active" | "inactive")
              }
            >
              <SelectTrigger>
                <SelectValue placeholder="Status" />
              </SelectTrigger>
              <SelectPopup alignItemWithTrigger={false}>
                <SelectItem value="active">Aktif</SelectItem>
                <SelectItem value="inactive">Non-Aktif</SelectItem>
              </SelectPopup>
            </Select>
          </div>
        )}
      />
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
              <Spinner className="mr-2" />
              Menyimpan...
            </>
          ) : (
            "Simpan Tagihan"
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
      <Drawer open={open} onOpenChange={onOpenChange}>
        <DrawerPopup showBar>
          <DrawerHeader>
            <DrawerTitle>
              {isEditing ? "Edit Langganan" : "Langganan Baru"}
            </DrawerTitle>
            <DrawerDescription>
              {isEditing
                ? "Perbarui detail langganan Anda."
                : "Tambahkan tagihan bulanan atau langganan baru."}
            </DrawerDescription>
          </DrawerHeader>
          <form onSubmit={handleFormSubmit} className="contents">
            <DrawerPanel>{FormFieldsContext}</DrawerPanel>
            <DrawerFooter>{FormSubmitButton}</DrawerFooter>
          </form>
        </DrawerPopup>
      </Drawer>
    );
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle className="text-2xl">
            {isEditing ? "Edit Langganan" : "Langganan Baru"}
          </DialogTitle>
          <DialogDescription className="-mt-1 font-medium">
            {isEditing
              ? "Perbarui detail langganan Anda."
              : "Tambahkan tagihan bulanan atau langganan baru."}
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleFormSubmit} className="contents">
          <DialogPanel>{FormFieldsContext}</DialogPanel>
          <DialogFooter className="flex justify-end gap-3.5">
            <DialogClose render={<Button variant="ghost" />}>Batal</DialogClose>
            {FormSubmitButton}
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
