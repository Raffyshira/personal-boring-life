"use client";

import { useState } from "react";
import { Plus, Wallet, MoreHorizontal } from "lucide-react";
import { useMediaQuery } from "@/hooks/use-media-query";
import { AccountDialog } from "@/components/dashboard/features/account/account-dialog";
import { TransactionDialog } from "@/components/dashboard/features/transactions/transaction-dialog";
import {
  Drawer,
  DrawerTrigger,
  DrawerPopup,
  DrawerHeader,
  DrawerTitle,
  DrawerMenu,
  DrawerMenuItem,
} from "@/components/ui/drawer";
import { Button } from "@/components/ui/button";
import { IconPlus } from "@tabler/icons-react";

export type ActionConfig = {
  label: string;
  icon: React.ReactNode;
  onClick: () => void;
  className?: string;
  variant?:
    | "default"
    | "destructive"
    | "outline"
    | "secondary"
    | "ghost"
    | "link";
};

type ActionButtonsProps = {
  actions: ActionConfig[];
  mobileTitle?: string;
  mobileTriggerIcon?: React.ReactNode;
};

export function ActionButtons({
  actions,
  mobileTitle = "Menu",
  mobileTriggerIcon = <IconPlus className="h-4 w-4" />,
}: ActionButtonsProps) {
  const isMobile = useMediaQuery("max-md");
  const [menuOpen, setMenuOpen] = useState(false);

  if (isMobile) {
    if (actions.length === 0) return null;

    if (actions.length === 1) {
      const action = actions[0];
      return (
        <Button
          size="icon"
          variant="outline"
          onClick={action.onClick}
          className={action.className}
        >
          {action.icon}
        </Button>
      );
    }

    return (
      <Drawer open={menuOpen} onOpenChange={setMenuOpen}>
        <DrawerTrigger render={<Button size="icon" variant="outline" />}>
          {mobileTriggerIcon}
        </DrawerTrigger>
        <DrawerPopup showBar>
          <DrawerHeader>
            <DrawerTitle>{mobileTitle}</DrawerTitle>
          </DrawerHeader>
          <DrawerMenu className="p-6 pt-0">
            {actions.map((action, idx) => (
              <DrawerMenuItem
                key={idx}
                onClick={() => {
                  setMenuOpen(false);
                  setTimeout(() => action.onClick(), 200);
                }}
              >
                {action.icon} {action.label}
              </DrawerMenuItem>
            ))}
          </DrawerMenu>
        </DrawerPopup>
      </Drawer>
    );
  }

  return (
    <div className="flex flex-row flex-wrap items-center gap-2">
      {actions.map((action, idx) => (
        <Button
          key={idx}
          variant={action.variant || "default"}
          size="sm"
          className={action.className}
          onClick={action.onClick}
        >
          {action.icon} {action.label}
        </Button>
      ))}
    </div>
  );
}

type GlobalProps = {
  accounts: any[];
  categories?: any[];
  hideAddAccount?: boolean;
};

export function GlobalActionButtons({
  accounts,
  categories = [],
  hideAddAccount = false,
}: GlobalProps) {
  const [transactionOpen, setTransactionOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);

  const actions: ActionConfig[] = [
    ...(!hideAddAccount
      ? [
          {
            label: "Account",
            icon: <Wallet className="mr-2 h-4 w-4" />,
            onClick: () => setAccountOpen(true),
          },
        ]
      : []),
    {
      label: "Transaction",
      icon: <Plus className="mr-2 h-4 w-4" />,
      onClick: () => setTransactionOpen(true),
    },
  ];

  return (
    <>
      <ActionButtons
        actions={actions}
        mobileTitle="Create New"
        mobileTriggerIcon={<Plus className="h-4 w-4" />}
      />

      <AccountDialog
        accounts={accounts}
        open={accountOpen}
        onOpenChange={setAccountOpen}
        showTrigger={false}
      />
      <TransactionDialog
        accounts={accounts}
        categories={categories}
        open={transactionOpen}
        onOpenChange={setTransactionOpen}
        showTrigger={false}
      />
    </>
  );
}
