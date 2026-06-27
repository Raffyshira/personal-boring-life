"use client";

import React, { useState } from "react";
import { useForm } from "@tanstack/react-form";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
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
import { upsertPillar, deletePillar } from "@/app/actions/pillar";
import {
  IconEdit,
  IconTrash,
  IconPlus,
  IconChartPie,
} from "@tabler/icons-react";
import { ConfirmDeleteDialog } from "../../shared/confirm-delete-dialog";
import {
  Progress,
  ProgressTrack,
  ProgressIndicator,
} from "@/components/ui/progress";

const pillarSchema = z.object({
  name: z.string().min(1, "Nama pilar tidak boleh kosong"),
  percentage: z
    .number()
    .min(0, "Persentase minimal 0")
    .max(100, "Persentase maksimal 100"),
});

type Props = {
  pillars: any[];
  trigger: React.ReactElement;
};

export function PillarManagerDialog({ pillars, trigger }: Props) {
  const [open, setOpen] = useState(false);
  const [editingPillar, setEditingPillar] = useState<any | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [pillarToDelete, setPillarToDelete] = useState<any | null>(null);

  const form = useForm({
    defaultValues: {
      name: "",
      percentage: 0,
    },
    validators: {
      onChange: pillarSchema,
    },
    onSubmit: async ({ value }) => {
      const result = await upsertPillar({
        id: editingPillar?.id,
        name: value.name,
        percentage: value.percentage,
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
          description: editingPillar
            ? "Pilar berhasil diperbarui!"
            : "Pilar berhasil ditambahkan!",
          type: "success",
        });
        setEditingPillar(null);
        form.reset();
      }
    },
  });

  const handleEdit = (pillar: any) => {
    setEditingPillar(pillar);
    form.setFieldValue("name", pillar.name);
    form.setFieldValue("percentage", Number(pillar.percentage));
  };

  const handleDelete = async (id: string) => {
    setIsDeleting(true);
    const result = await deletePillar(id);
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
        description: "Pilar berhasil dihapus!",
        type: "success",
      });
      setPillarToDelete(null);
    }
  };

  const totalPercentage = pillars.reduce(
    (sum, p) => sum + Number(p.percentage),
    0
  );
  const isTotalPerfect = totalPercentage === 100;

  return (
    <Dialog
      open={open}
      onOpenChange={(val) => {
        setOpen(val);
        if (!val) {
          setEditingPillar(null);
          form.reset();
        }
      }}
    >
      <DialogTrigger render={trigger} />
      <DialogContent className="flex max-h-[80vh] max-w-2xl flex-col">
        <DialogHeader>
          <DialogTitle>Atur Pilar Budget</DialogTitle>
          <DialogDescription>
            Kelola pilar alokasi keuangan Anda (misal: Kebutuhan, Keinginan,
            Tabungan) beserta target persentasenya.
          </DialogDescription>
        </DialogHeader>

        <DialogPanel className="flex min-h-0 flex-1 flex-col gap-6 md:flex-row">
          {/* List Pilar */}
          <div className="flex flex-1 flex-col overflow-hidden rounded-md border">
            <div className="flex items-center justify-between border-b bg-muted px-4 py-2 text-sm font-medium">
              <span>Daftar Pilar</span>
              {/* <Button
                size="xs"
                variant="ghost"
                onClick={() => {
                  setEditingPillar(null);
                  form.reset();
                }}
              >
                <IconPlus className="mr-1 size-4" /> Baru
              </Button> */}
            </div>
            <div className="flex flex-1 flex-col gap-1 overflow-y-auto p-2">
              {pillars.length === 0 ? (
                <div className="m-2 flex h-full items-center justify-center rounded-md border border-dashed p-4 text-center text-sm text-muted-foreground">
                  Belum ada pilar budget. Silakan buat baru.
                </div>
              ) : (
                pillars.map((p) => (
                  <div
                    key={p.id}
                    className="group flex items-center justify-between rounded-md p-2 hover:bg-accent"
                  >
                    <div className="flex items-center gap-3">
                      <div className="flex size-8 items-center justify-center rounded-md border bg-muted/50">
                        <IconChartPie className="size-4 text-primary" />
                      </div>
                      <div className="flex flex-col">
                        <span className="text-sm font-medium">{p.name}</span>
                        <span className="text-xs font-medium text-muted-foreground">
                          Target: {Number(p.percentage)}%
                        </span>
                      </div>
                    </div>
                    <div className="flex gap-1 opacity-0 transition-opacity group-hover:opacity-100">
                      <Button
                        size="icon-sm"
                        variant="ghost"
                        onClick={() => handleEdit(p)}
                      >
                        <IconEdit className="size-4 text-muted-foreground" />
                      </Button>
                      <Button
                        size="icon-sm"
                        variant="ghost"
                        onClick={() => setPillarToDelete(p)}
                      >
                        <IconTrash className="size-4 text-destructive/70" />
                      </Button>
                    </div>
                  </div>
                ))
              )}
            </div>

            {/* Total Percentage Status */}
            <div
              className={`flex flex-col gap-2 border-t p-3 text-sm ${isTotalPerfect ? "bg-success/5" : "bg-amber-500/5"}`}
            >
              <div className="flex justify-between font-semibold">
                <span>Total Persentase:</span>
                <span
                  className={isTotalPerfect ? "text-success" : "text-amber-500"}
                >
                  {totalPercentage}%
                </span>
              </div>
              <Progress value={Math.min(totalPercentage, 100)} className="h-2">
                <ProgressTrack className="h-2">
                  <ProgressIndicator
                    className={
                      isTotalPerfect
                        ? "bg-success"
                        : totalPercentage > 100
                          ? "bg-destructive"
                          : "bg-amber-500"
                    }
                  />
                </ProgressTrack>
              </Progress>
              {!isTotalPerfect && (
                <p className="text-xs font-medium text-amber-600 dark:text-amber-400">
                  {totalPercentage < 100
                    ? `Masih ada sisa ${100 - totalPercentage}% yang belum dialokasikan.`
                    : `Total persentase melebihi 100% (berlebih ${totalPercentage - 100}%).`}
                </p>
              )}
            </div>
          </div>

          {/* Form Editor */}
          <div className="flex flex-1 flex-col gap-4 rounded-md border bg-muted/20 p-4">
            <h3 className="mb-2 border-b pb-2 text-sm font-semibold">
              {editingPillar ? "Edit Pilar" : "Tambah Pilar Baru"}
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
                    <Label htmlFor="p-name">Nama Pilar</Label>
                    <Input
                      id="p-name"
                      value={field.state.value}
                      onChange={(e) => field.handleChange(e.target.value)}
                      placeholder="Contoh: Kebutuhan Pokok"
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
                name="percentage"
                children={(field) => (
                  <div className="flex flex-col gap-2">
                    <Label htmlFor="p-percentage">Target Persentase (%)</Label>
                    <Input
                      id="p-percentage"
                      type="number"
                      step="0.1"
                      value={field.state.value || ""}
                      onChange={(e) => {
                        const val = parseFloat(e.target.value);
                        field.handleChange(isNaN(val) ? 0 : val);
                      }}
                      placeholder="50"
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

              <div className="mt-auto flex justify-end gap-2 pt-4">
                {editingPillar && (
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => {
                      setEditingPillar(null);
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
        </DialogPanel>

        <DialogFooter className="mt-4 pt-4">
          <DialogClose render={<Button variant="outline">Tutup</Button>} />
        </DialogFooter>
      </DialogContent>

      <ConfirmDeleteDialog
        open={!!pillarToDelete}
        onOpenChange={(open) => !open && setPillarToDelete(null)}
        title="Hapus Pilar?"
        description={`Anda yakin ingin menghapus pilar "${pillarToDelete?.name}"? Kategori yang menggunakan pilar ini akan kehilangan referensinya.`}
        onConfirm={() => handleDelete(pillarToDelete?.id)}
        isDeleting={isDeleting}
      />
    </Dialog>
  );
}
