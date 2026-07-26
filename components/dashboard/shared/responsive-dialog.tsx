"use client";

import React from "react";
import { useMediaQuery } from "@/hooks/use-media-query";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogPanel,
  DialogFooter,
  DialogClose,
} from "@/components/ui/dialog";
import {
  Drawer,
  DrawerPopup,
  DrawerHeader,
  DrawerTitle,
  DrawerDescription,
  DrawerPanel,
  DrawerFooter,
  DrawerClose,
  DrawerTrigger,
} from "@/components/ui/drawer";
import { DialogTrigger } from "@/components/ui/dialog";

type ResponsiveDialogProps = {
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  trigger?: React.ReactElement;
  title: React.ReactNode;
  description?: React.ReactNode;
  children: React.ReactNode;
  footer?: React.ReactNode;
  onSubmit?: (e: React.FormEvent) => void;
  className?: string; // Additional classes for DialogContent
  panelClassName?: string; // Additional classes for DialogPanel/DrawerPanel
};

export function ResponsiveDialog({
  open,
  onOpenChange,
  trigger,
  title,
  description,
  children,
  footer,
  onSubmit,
  className,
  panelClassName,
}: ResponsiveDialogProps) {
  const isMobile = useMediaQuery("max-md");

  const Content = (
    <>
      {isMobile ? (
        <DrawerPanel className={panelClassName}>{children}</DrawerPanel>
      ) : (
        <DialogPanel className={panelClassName}>{children}</DialogPanel>
      )}

      {footer &&
        (isMobile ? (
          <DrawerFooter>{footer}</DrawerFooter>
        ) : (
          <DialogFooter className="flex justify-end gap-3.5">
            {footer}
          </DialogFooter>
        ))}
    </>
  );

  const WrappedContent = onSubmit ? (
    <form onSubmit={onSubmit} className="contents">
      {Content}
    </form>
  ) : (
    Content
  );

  if (isMobile) {
    return (
      <Drawer open={open} onOpenChange={onOpenChange}>
        {trigger && <DrawerTrigger render={trigger} />}
        <DrawerPopup showBar>
          <DrawerHeader>
            <DrawerTitle>{title}</DrawerTitle>
            {description && (
              <DrawerDescription>{description}</DrawerDescription>
            )}
          </DrawerHeader>
          {WrappedContent}
        </DrawerPopup>
      </Drawer>
    );
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      {trigger && <DialogTrigger render={trigger} />}
      <DialogContent className={className}>
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          {description && (
            <DialogDescription>{description}</DialogDescription>
          )}
        </DialogHeader>
        {WrappedContent}
      </DialogContent>
    </Dialog>
  );
}

export function ResponsiveDialogClose({
  render,
  ...props
}: {
  render?: React.ReactElement;
}) {
  const isMobile = useMediaQuery("max-md");
  if (isMobile) {
    return <DrawerClose render={render} {...props} />;
  }
  return <DialogClose render={render} {...props} />;
}
