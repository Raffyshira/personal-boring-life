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
  ResponsiveDialog,
  ResponsiveDialogClose,
} from "@/components/dashboard/shared/responsive-dialog";
import { Spinner } from "@/components/ui/spinner";
import { toastManager } from "@/components/ui/toast";
import { upsertCategory, deleteCategory } from "@/app/actions/category";
import {
  IconSettings,
  IconEdit,
  IconTrash,
  IconPlus,
  IconPackage,
} from "@tabler/icons-react";
import { ConfirmDeleteDialog } from "../../shared/confirm-delete-dialog";
import { DynamicIcon } from "../../shared/dynamic-icon";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";

const categorySchema = z.object({
  name: z.string().min(1, "Nama kategori tidak boleh kosong"),
  type: z.enum(["income", "expense"]),
  pillar_id: z.string().nullable(),
  parent_id: z.string().nullable(),
  is_fixed_expense: z.boolean(),
});

type Props = {
  categories: any[];
  pillars: any[];
  trigger?: React.ReactElement;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  showTrigger?: boolean;
};

export function CategoryManagerDialog({
  categories,
  pillars,
  trigger,
  open: controlledOpen,
  onOpenChange: setControlledOpen,
  showTrigger = true,
}: Props) {
  const [internalOpen, setInternalOpen] = useState(false);
  const open = controlledOpen !== undefined ? controlledOpen : internalOpen;
  const setOpen = setControlledOpen || setInternalOpen;
  const [editingCategory, setEditingCategory] = useState<any | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [categoryToDelete, setCategoryToDelete] = useState<any | null>(null);

  const form = useForm({
    defaultValues: {
      name: "",
      type: "expense" as "income" | "expense",
      pillar_id: "" as any,
      parent_id: "" as any,
      is_fixed_expense: false,
    },
    validators: {
      onChange: categorySchema,
    },
    onSubmit: async ({ value }) => {
      const result = await upsertCategory({
        id: editingCategory?.id,
        name: value.name,
        type: value.type,
        pillar_id:
          value.type === "expense" && !value.parent_id
            ? (value.pillar_id as any) || null
            : null,
        parent_id: value.type === "expense" ? value.parent_id || null : null,
        is_fixed_expense:
          value.type === "expense" ? value.is_fixed_expense : false,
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
          description: editingCategory
            ? "Kategori berhasil diperbarui!"
            : "Kategori berhasil ditambahkan!",
          type: "success",
        });
        setEditingCategory(null);
        form.reset();
      }
    },
  });

  const handleEdit = (category: any) => {
    setEditingCategory(category);
    form.setFieldValue("name", category.name);
    form.setFieldValue("type", category.type);
    form.setFieldValue("pillar_id", category.pillar_id || "");
    form.setFieldValue("parent_id", category.parent_id || "");
    form.setFieldValue("is_fixed_expense", category.is_fixed_expense || false);
  };

  const handleDelete = async (id: string) => {
    setIsDeleting(true);
    const result = await deleteCategory(id);
    setIsDeleting(false);

    if (result.error) {
      toastManager.add({
        title: "Error",
        description: result.error,
        type: "error",
      });
    } else {
      toastManager.add({
        title: "Sukses",
        description: "Kategori berhasil dihapus!",
        type: "success",
      });
      setCategoryToDelete(null);
    }
  };

  return (
    <>
      <ResponsiveDialog
        open={open}
        onOpenChange={(val) => {
          setOpen(val);
          if (!val) {
            setEditingCategory(null);
            form.reset();
          }
        }}
        trigger={showTrigger && trigger ? trigger : undefined}
        title="Atur Master Kategori"
        description="Kelola kategori pemasukan dan pengeluaran Anda beserta pengelompokan 50/30/20."
        className="flex max-h-[80vh] max-w-2xl flex-col"
        panelClassName="flex min-h-0 flex-1 flex-col gap-6 md:flex-row"
        footer={
          <ResponsiveDialogClose
            render={<Button variant="outline">Tutup</Button>}
          />
        }
      >
        {/* List Kategori */}
        <div className="flex flex-1 flex-col overflow-hidden rounded-md border">
          <div className="flex items-center justify-between border-b bg-muted px-4 py-2 text-sm font-medium">
            <span>Daftar Kategori</span>
            <Button
              size="xs"
              variant="ghost"
              onClick={() => {
                setEditingCategory(null);
                form.reset();
              }}
            >
              <IconPlus className="mr-1 size-4" /> Baru
            </Button>
          </div>
          <div className="flex flex-1 flex-col gap-1 overflow-y-auto p-2">
            {categories
              .filter((c) => !c.parent_id)
              .map((parent) => (
                <React.Fragment key={parent.id}>
                  <div className="group flex items-center justify-between rounded-md p-2 hover:bg-accent">
                    <div className="flex items-center gap-3">
                      <div className="flex size-8 items-center justify-center rounded-md border bg-muted/50">
                        <DynamicIcon
                          name={parent.name}
                          fallbackText={parent.name}
                          className="size-4"
                        />
                      </div>
                      <div className="flex flex-col">
                        <span className="text-sm font-medium">
                          {parent.name}
                        </span>
                        <div className="flex items-center gap-2">
                          <Badge
                            variant={
                              parent.type === "income"
                                ? "default"
                                : "destructive"
                            }
                            className={`rounded-sm px-1.5 py-0.5 text-[10px] font-medium capitalize shadow-none ${
                              parent.type === "income"
                                ? "bg-success/20 text-success-foreground hover:bg-success/30"
                                : "bg-destructive/10 text-destructive hover:bg-destructive/20"
                            }`}
                          >
                            {parent.type === "income" ? "Income" : "Expense"}
                          </Badge>

                          {parent.type === "expense" && parent.pillar_id && (
                            <Badge
                              variant="secondary"
                              className={`rounded-sm bg-primary/10 px-1.5 py-0.5 text-[10px] font-medium text-primary capitalize shadow-none`}
                            >
                              {pillars.find((p) => p.id === parent.pillar_id)
                                ?.name || "Unknown"}
                            </Badge>
                          )}
                        </div>
                      </div>
                    </div>
                    <div className="flex gap-1 opacity-0 transition-opacity group-hover:opacity-100">
                      <Button
                        size="icon-sm"
                        variant="ghost"
                        onClick={() => handleEdit(parent)}
                      >
                        <IconEdit className="size-4 text-muted-foreground" />
                      </Button>
                      <Button
                        size="icon-sm"
                        variant="ghost"
                        onClick={() => setCategoryToDelete(parent)}
                      >
                        <IconTrash className="size-4 text-destructive/70" />
                      </Button>
                    </div>
                  </div>

                  {categories
                    .filter((c) => c.parent_id === parent.id)
                    .map((child) => (
                      <div
                        key={child.id}
                        className="group ml-6 flex items-center justify-between rounded-md border-l-2 border-muted p-2 pl-4 hover:bg-accent"
                      >
                        <div className="flex items-center justify-center gap-3">
                          <div className="flex size-7 items-center justify-center rounded-md border bg-muted/30">
                            <IconPackage className="size-4 text-muted-foreground" />
                          </div>
                          <div className="flex flex-col">
                            <span className="text-sm font-medium text-muted-foreground">
                              {child.name}
                            </span>
                          </div>
                        </div>
                        <div className="flex gap-1 opacity-0 transition-opacity group-hover:opacity-100">
                          <Button
                            size="icon-sm"
                            variant="ghost"
                            onClick={() => handleEdit(child)}
                          >
                            <IconEdit className="size-4 text-muted-foreground" />
                          </Button>
                          <Button
                            size="icon-sm"
                            variant="ghost"
                            onClick={() => setCategoryToDelete(child)}
                          >
                            <IconTrash className="size-4 text-destructive/70" />
                          </Button>
                        </div>
                      </div>
                    ))}
                </React.Fragment>
              ))}
          </div>
        </div>

        {/* Form Editor */}
        <div className="flex flex-1 flex-col gap-4 rounded-md border bg-muted/20 p-4">
          <h3 className="mb-2 border-b pb-2 text-sm font-semibold">
            {editingCategory ? "Edit Kategori" : "Tambah Kategori Baru"}
          </h3>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              form.handleSubmit();
            }}
            className="flex flex-1 flex-col gap-4"
          >
            <form.Field
              name="name"
              children={(field) => (
                <div className="flex flex-col gap-2">
                  <Label htmlFor="c-name">Nama Kategori</Label>
                  <Input
                    id="c-name"
                    value={field.state.value}
                    onChange={(e) => field.handleChange(e.target.value)}
                    placeholder="Makan siang"
                  />
                  {field.state.meta.errors &&
                    field.state.meta.errors.length > 0 && (
                      <p className="text-xs font-medium text-destructive">
                        {field.state.meta.errors
                          .map((err: any) =>
                            typeof err === "object" && err
                              ? err.message || JSON.stringify(err)
                              : String(err)
                          )
                          .join(", ")}
                      </p>
                    )}
                </div>
              )}
            />

            <form.Field
              name="type"
              children={(field) => (
                <div className="flex flex-col gap-2">
                  <Label htmlFor="c-type">Tipe</Label>
                  <Select
                    id="c-type"
                    value={field.state.value}
                    onValueChange={(val) => {
                      field.handleChange(val as "income" | "expense");
                      if (val === "income") {
                        form.setFieldValue("pillar_id", "");
                      }
                    }}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Pilih Tipe" />
                    </SelectTrigger>
                    <SelectPopup alignItemWithTrigger={false}>
                      <SelectItem value="expense">Pengeluaran</SelectItem>
                      <SelectItem value="income">Pemasukan</SelectItem>
                    </SelectPopup>
                  </Select>
                </div>
              )}
            />

            <form.Subscribe
              selector={(state) => ({
                type: state.values.type,
                parentId: state.values.parent_id,
              })}
              children={({ type, parentId }) =>
                type === "expense" ? (
                  <>
                    <form.Field
                      name="parent_id"
                      children={(field) => (
                        <div className="flex flex-col gap-2">
                          <Label htmlFor="c-parent">
                            Induk Kategori (Opsional)
                          </Label>
                          <Select
                            id="c-parent"
                            value={field.state.value || ""}
                            onValueChange={(val) => {
                              field.handleChange(val as any);
                              if (val) {
                                // Clear pillar if it becomes a subcategory
                                form.setFieldValue("pillar_id", "");
                              }
                            }}
                          >
                            <SelectTrigger
                              className={
                                !field.state.value
                                  ? "text-muted-foreground"
                                  : ""
                              }
                            >
                              <span className="flex-1 truncate text-left">
                                {field.state.value
                                  ? categories.find(
                                      (c) => c.id === field.state.value
                                    )?.name || field.state.value
                                  : "Pilih Induk Kategori"}
                              </span>
                            </SelectTrigger>
                            <SelectPopup alignItemWithTrigger={false}>
                              <SelectItem value="">(Tidak ada)</SelectItem>
                              {categories
                                .filter(
                                  (c) =>
                                    c.type === "expense" &&
                                    !c.parent_id &&
                                    c.id !== editingCategory?.id
                                )
                                .map((c) => (
                                  <SelectItem key={c.id} value={c.id}>
                                    {c.name}
                                  </SelectItem>
                                ))}
                            </SelectPopup>
                          </Select>
                          <p className="mt-1 text-[11px] text-muted-foreground">
                            Sub-kategori akan mengikuti Grup 50/30/20 dari
                            induknya.
                          </p>
                        </div>
                      )}
                    />

                    {!parentId && (
                      <form.Field
                        name="pillar_id"
                        children={(field) => (
                          <div className="flex flex-col gap-2">
                            <Label htmlFor="c-pillar">
                              Pilar Budget (Opsional)
                            </Label>
                            <Select
                              id="c-pillar"
                              value={field.state.value || ""}
                              onValueChange={(val) =>
                                field.handleChange(val as any)
                              }
                            >
                              <SelectTrigger
                                className={
                                  !field.state.value
                                    ? "text-muted-foreground"
                                    : ""
                                }
                              >
                                <SelectValue>
                                  {field.state.value
                                    ? pillars.find(
                                        (c) => c.id === field.state.value
                                      )?.name || field.state.value
                                    : "Pilih Pillar Budget"}
                                </SelectValue>
                              </SelectTrigger>
                              <SelectPopup alignItemWithTrigger={false}>
                                {pillars.map((p) => (
                                  <SelectItem key={p.id} value={p.id}>
                                    {p.name} ({p.percentage}%)
                                  </SelectItem>
                                ))}
                              </SelectPopup>
                            </Select>
                            <p className="mt-1 text-[11px] text-muted-foreground">
                              Digunakan untuk mengelompokkan budget Anda.
                            </p>
                          </div>
                        )}
                      />
                    )}

                    <form.Field
                      name="is_fixed_expense"
                      children={(field) => (
                        <div className="flex flex-row items-center justify-between rounded-md border p-3">
                          <div className="flex flex-col gap-1">
                            <Label htmlFor="c-fixed" className="text-sm">
                              Tagihan Sekali Bayar
                            </Label>
                            <p className="text-[11px] text-muted-foreground">
                              (Fixed Expense). Jika aktif, batas aman
                              pengeluaran (pacing) tidak dihitung.
                            </p>
                          </div>
                          <Switch
                            id="c-fixed"
                            checked={field.state.value}
                            onCheckedChange={field.handleChange}
                          />
                        </div>
                      )}
                    />
                  </>
                ) : null
              }
            />

            <div className="mt-auto flex justify-end gap-2 pt-4">
              {editingCategory && (
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    setEditingCategory(null);
                    form.reset();
                  }}
                >
                  Batal
                </Button>
              )}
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
          </form>
        </div>
      </ResponsiveDialog>

      <ConfirmDeleteDialog
        open={!!categoryToDelete}
        onOpenChange={(open) => !open && setCategoryToDelete(null)}
        title="Hapus Kategori?"
        description={`Anda yakin ingin menghapus kategori "${categoryToDelete?.name}"? Transaksi yang sudah menggunakan kategori ini tidak akan dihapus, namun mungkin akan kehilangan referensi nama kategori.`}
        onConfirm={() => handleDelete(categoryToDelete?.id)}
        isDeleting={isDeleting}
      />
    </>
  );
}
