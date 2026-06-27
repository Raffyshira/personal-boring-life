"use client";

import { useState } from "react";
import { SubscriptionsList } from "@/components/dashboard/features/subscriptions/subscriptions-list";
import { SubscriptionDialog } from "@/components/dashboard/features/subscriptions/subscription-dialog";
import { Button } from "@/components/ui/button";
import { IconPlus } from "@tabler/icons-react";
import { Frame, FramePanel } from "@/components/ui/frame";
import { useMediaQuery } from "@/hooks/use-media-query";

type SubscriptionsViewProps = {
  subscriptions: any[];
  accounts: any[];
  categories: any[];
};

export function SubscriptionsView({
  subscriptions,
  accounts,
  categories,
}: SubscriptionsViewProps) {
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  const isMobile = useMediaQuery("max-md");

  return (
    <Frame>
      <div className="flex flex-1 flex-col gap-4">
        <FramePanel>
          <div className="mb-4 flex w-full items-center justify-between">
            <div className="flex w-full flex-col gap-1">
              <h1 className="text-2xl leading-tight font-semibold">
                Tagihan & Langganan
              </h1>
              <p className="text-base text-muted-foreground">
                Kelola semua tagihan bulanan dan langganan Anda.
              </p>
            </div>
            <Button
              onClick={() => setIsDialogOpen(true)}
              className="gap-2"
              size={isMobile ? "icon-sm" : "default"}
              variant={isMobile ? "outline" : "default"}
            >
              <IconPlus className="size-4" />
              <span className={isMobile ? "hidden" : ""}>Langganan Baru</span>
            </Button>
          </div>
          <SubscriptionsList
            subscriptions={subscriptions}
            accounts={accounts}
            categories={categories}
          />
        </FramePanel>
      </div>

      <SubscriptionDialog
        accounts={accounts}
        categories={categories}
        open={isDialogOpen}
        onOpenChange={setIsDialogOpen}
      />
    </Frame>
  );
}
