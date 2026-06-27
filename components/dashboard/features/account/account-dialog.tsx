"use client";

import * as React from "react";
import { useForm } from "@tanstack/react-form";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Wallet } from "lucide-react";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectItem,
  SelectPopup,
  SelectTrigger,
} from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { addAccount, editAccount, deleteAccount } from "@/app/actions/account";
import { toastManager } from "@/components/ui/toast";
import { Trash2 } from "lucide-react";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogPanel,
  DialogPopup,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Spinner } from "@/components/ui/spinner";
import { ConfirmDeleteDialog } from "@/components/dashboard/shared/confirm-delete-dialog";
import { useMediaQuery } from "@/hooks/use-media-query";
import {
  Drawer,
  DrawerClose,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerPanel,
  DrawerPopup,
  DrawerTitle,
  DrawerTrigger,
} from "@/components/ui/drawer";

const accountSchema = z.object({
  name: z.string().min(1, "Account name is required"),
  type: z.enum(["cash", "bank", "e-wallet"]),
  initial_balance: z.number().min(0, "Balance cannot be negative"),
});

type Props = {
  accounts?: any[];
  accountToEdit?: any;
  trigger?: React.ReactElement;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  showTrigger?: boolean;
};

export function AccountDialog({
  accounts = [],
  accountToEdit,
  trigger,
  open: controlledOpen,
  onOpenChange: setControlledOpen,
  showTrigger = true,
}: Props) {
  const [internalOpen, setInternalOpen] = React.useState(false);
  const open = controlledOpen !== undefined ? controlledOpen : internalOpen;
  const setOpen = setControlledOpen || setInternalOpen;
  const isMobile = useMediaQuery("max-md");
  const [isDeleting, setIsDeleting] = React.useState(false);

  const isEdit = !!accountToEdit;
  const hasCashAccount = accounts.some(
    (acc) => acc.type === "cash" && acc.id !== accountToEdit?.id
  );

  const form = useForm({
    defaultValues: {
      name: accountToEdit?.name || "",
      type: (accountToEdit?.type || "bank") as "cash" | "bank" | "e-wallet",
      initial_balance: accountToEdit?.initial_balance
        ? Number(accountToEdit.initial_balance)
        : 0,
    },
    validators: {
      onChange: accountSchema,
    },
    onSubmit: async ({ value }) => {
      if (isEdit) {
        const result = await editAccount({
          id: accountToEdit.id,
          name: value.name,
          type: value.type,
          initial_balance: value.initial_balance,
        });

        if (result.error) {
          toastManager.add({
            title: "Error",
            description: result.error,
            type: "error",
          });
          return;
        }

        toastManager.add({
          title: "Success",
          description: "Account updated successfully!",
          type: "success",
        });
        setOpen(false);
      } else {
        const result = await addAccount({
          name: value.name,
          type: value.type,
          initial_balance: value.initial_balance,
        });

        if (result.error) {
          toastManager.add({
            title: "Error",
            description: result.error,
            type: "error",
          });
          return;
        }

        toastManager.add({
          title: "Success",
          description: "Account added successfully!",
          type: "success",
        });
        setOpen(false);
        form.reset();
      }
    },
  });

  const handleDelete = async () => {
    if (!accountToEdit) return;

    setIsDeleting(true);
    const result = await deleteAccount(accountToEdit.id);
    setIsDeleting(false);

    if (result.error) {
      toastManager.add({
        title: "Error",
        description: result.error,
        type: "error",
      });
      return;
    }
    toastManager.add({
      title: "Success",
      description: "Account deleted successfully!",
      type: "success",
    });
    setOpen(false);
  };

  // --- REUSABLE BLOCKS ---

  // 1. Kumpulan Form Fields
  const FormFieldsContext = (
    <div className="flex flex-col gap-6">
      <form.Field
        name="type"
        children={(field) => (
          <div className="flex flex-col gap-2">
            <Label htmlFor={`type-id-${accountToEdit?.id || "new"}`}>
              Account Type
            </Label>
            <Select
              id={`type-id-${accountToEdit?.id || "new"}`}
              value={field.state.value}
              onValueChange={(val: any) => field.handleChange(val)}
            >
              <SelectTrigger className="capitalize">
                <span className="flex-1 truncate text-left">
                  {field.state.value || "Select type"}
                </span>
              </SelectTrigger>
              <SelectPopup alignItemWithTrigger={false}>
                <SelectItem value="bank">Bank</SelectItem>
                <SelectItem value="e-wallet">E-Wallet</SelectItem>
                <SelectItem value="cash" disabled={hasCashAccount}>
                  Cash {hasCashAccount && "(Already exists)"}
                </SelectItem>
              </SelectPopup>
            </Select>
          </div>
        )}
      />

      <form.Field
        name="name"
        children={(field) => (
          <div className="flex flex-col gap-2">
            <Label htmlFor={`name-id-${accountToEdit?.id || "new"}`}>
              Account Name
            </Label>
            <Input
              id={`name-id-${accountToEdit?.id || "new"}`}
              value={field.state.value}
              onChange={(e) => field.handleChange(e.target.value)}
              placeholder="e.g. BCA, Gopay, Cash"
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

      <form.Field
        name="initial_balance"
        children={(field) => (
          <div className="flex flex-col gap-2">
            <Label htmlFor={`balance-id-${accountToEdit?.id || "new"}`}>
              Initial Balance (Rp)
            </Label>
            <Input
              id={`balance-id-${accountToEdit?.id || "new"}`}
              type="text"
              inputMode="numeric"
              value={
                field.state.value !== undefined &&
                field.state.value !== null &&
                !Number.isNaN(field.state.value)
                  ? new Intl.NumberFormat("id-ID").format(
                      Number(field.state.value)
                    )
                  : ""
              }
              onChange={(e) => {
                const rawValue = e.target.value.replace(/\D/g, "");
                field.handleChange(rawValue === "" ? 0 : Number(rawValue));
              }}
              placeholder="5000000"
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
    </div>
  );

  // 2. Reusable Submit Button
  const FormSubmitButton = (
    <form.Subscribe
      selector={(state) => [state.canSubmit, state.isSubmitting]}
      children={([canSubmit, isSubmitting]) => (
        <Button
          type="submit"
          disabled={!canSubmit || isSubmitting}
          className="w-auto"
        >
          {isSubmitting ? (
            <>
              <Spinner />
              Saving...
            </>
          ) : isEdit ? (
            "Save Changes"
          ) : (
            "Save Account"
          )}
        </Button>
      )}
    />
  );

  const defaultTrigger = (
    <Button variant="outline" className="bg-background text-foreground">
      <Wallet className="h-4 w-4" />
      <span>Add Account</span>
    </Button>
  );

  const triggerElement = trigger || defaultTrigger;
  const title = isEdit ? "Edit Account" : "New Account";
  const desc = isEdit
    ? "Update your account details."
    : "Add a new wallet, bank, or e-wallet account.";

  // --- RENDER ---

  if (isMobile) {
    return (
      <Drawer open={open} onOpenChange={setOpen}>
        {showTrigger && (
          <DrawerTrigger
            render={
              <Button
                variant="outline"
                className="bg-background text-foreground"
              />
            }
          >
            <Wallet className="h-4 w-4" />
          </DrawerTrigger>
        )}
        <DrawerPopup showBar>
          <DrawerHeader>
            <DrawerTitle>{title}</DrawerTitle>
            <DrawerDescription>{desc}</DrawerDescription>
          </DrawerHeader>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              e.stopPropagation();
              form.handleSubmit();
            }}
            className="flex flex-col"
          >
            <DrawerPanel>{FormFieldsContext}</DrawerPanel>
            <DrawerFooter className="flex w-full flex-col items-center justify-end gap-3 sm:flex-row">
              {isEdit && (
                <ConfirmDeleteDialog
                  title="Remove Account"
                  description="Are you sure you want to remove this account? If there are connected transactions, it will be archived so your history remains intact. Otherwise, it will be deleted permanently."
                  onConfirm={handleDelete}
                  isDeleting={isDeleting}
                  trigger={
                    <Button
                      type="button"
                      variant="destructive"
                      className="mt-2 w-full sm:mt-0 sm:w-auto"
                    >
                      {isDeleting ? (
                        <Spinner className="mr-2 h-4 w-4" />
                      ) : (
                        <Trash2 className="mr-2 h-4 w-4" />
                      )}
                      Delete Account
                    </Button>
                  }
                />
              )}
              {FormSubmitButton}
            </DrawerFooter>
          </form>
        </DrawerPopup>
      </Drawer>
    );
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      {showTrigger && <DialogTrigger render={triggerElement} />}
      <DialogPopup>
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>{desc}</DialogDescription>
        </DialogHeader>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            e.stopPropagation();
            form.handleSubmit();
          }}
          className="flex flex-col gap-6"
        >
          <DialogPanel className="flex flex-col gap-6">
            {FormFieldsContext}
          </DialogPanel>

          <DialogFooter className="flex w-full flex-row justify-between">
            <div>
              {isEdit && (
                <ConfirmDeleteDialog
                  title="Remove Account"
                  description="Are you sure you want to remove this account? If there are connected transactions, it will be archived so your history remains intact. Otherwise, it will be deleted permanently."
                  onConfirm={handleDelete}
                  isDeleting={isDeleting}
                  trigger={
                    <Button type="button" variant="destructive">
                      {isDeleting ? (
                        <Spinner className="mr-2 h-4 w-4" />
                      ) : (
                        <Trash2 className="mr-2 h-4 w-4" />
                      )}
                      Delete
                    </Button>
                  }
                />
              )}
            </div>
            <div className="flex gap-3">
              <DialogClose render={<Button variant="ghost" />}>
                Cancel
              </DialogClose>
              {FormSubmitButton}
            </div>
          </DialogFooter>
        </form>
      </DialogPopup>
    </Dialog>
  );
}
