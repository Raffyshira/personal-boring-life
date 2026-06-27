import {
  AlertDialog,
  AlertDialogClose,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogPopup,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import React from "react";

type ConfirmDeleteDialogProps = {
  title?: string;
  description?: string;
  onConfirm: () => void;
  trigger?: React.ReactElement;
  isDeleting?: boolean;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
};

export function ConfirmDeleteDialog({
  title = "Are you absolutely sure?",
  description = "This action cannot be undone.",
  onConfirm,
  trigger,
  isDeleting = false,
  open,
  onOpenChange,
}: ConfirmDeleteDialogProps) {
  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      {trigger && <AlertDialogTrigger nativeButton={false} render={trigger} />}
      <AlertDialogPopup>
        <AlertDialogHeader>
          <AlertDialogTitle>{title}</AlertDialogTitle>
          <AlertDialogDescription>{description}</AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter variant="bare">
          <AlertDialogClose
            render={
              <Button
                variant="ghost"
                disabled={isDeleting}
                onClick={() => onOpenChange?.(false)}
              />
            }
          >
            Cancel
          </AlertDialogClose>
          <Button
            variant="destructive"
            onClick={onConfirm}
            disabled={isDeleting}
          >
            {isDeleting ? <Spinner className="mr-2 h-4 w-4" /> : null}
            {isDeleting ? "Deleting..." : "Delete"}
          </Button>
        </AlertDialogFooter>
      </AlertDialogPopup>
    </AlertDialog>
  );
}
