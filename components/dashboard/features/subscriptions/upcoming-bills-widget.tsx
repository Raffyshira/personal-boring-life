"use client";

import React, { useState } from "react";
import { format, isPast, isToday, differenceInDays } from "date-fns";
import { markSubscriptionAsPaid } from "@/app/actions/subscription";
import {
  IconArrowRight,
  IconCheck,
  IconClock,
  IconAlertCircle,
  IconChevronRight,
} from "@tabler/icons-react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardHeader,
  CardTitle,
  CardContent,
  CardDescription,
  CardFooter,
  CardFrame,
  CardFrameFooter,
  CardPanel,
} from "@/components/ui/card";
import { toastManager } from "@/components/ui/toast";
import { DashboardCard } from "../../shared/dashboard-card";
import { cn } from "@/lib/utils";
import { DynamicIcon } from "../../shared/dynamic-icon";
import { ConfettiButton } from "@/components/ui/confetti";

type UpcomingBillsWidgetProps = {
  subscriptions: any[] | null;
};

export function UpcomingBillsWidget({
  subscriptions,
}: UpcomingBillsWidgetProps) {
  const [loadingIds, setLoadingIds] = useState<string[]>([]);

  // Filter only active subscriptions and sort by due date
  const activeSubscriptions = React.useMemo(() => {
    return (subscriptions || [])
      .filter((s) => s.status === "active")
      .sort(
        (a, b) =>
          new Date(a.due_date).getTime() - new Date(b.due_date).getTime()
      )
      .slice(0, 2); // Show top 4
  }, [subscriptions]);

  const handleMarkAsPaid = async (id: string, name: string) => {
    setLoadingIds((prev) => [...prev, id]);

    try {
      const res = await markSubscriptionAsPaid(id);

      if (res.error) {
        toastManager.add({
          title: "Error",
          description: res.error,
          type: "error",
        });
      } else {
        toastManager.add({
          title: "Success",
          description: `Tagihan ${name} berhasil dibayar.`,
          type: "success",
        });
      }
    } catch (error) {
      toastManager.add({
        title: "Error",
        description: "Gagal memproses pembayaran.",
        type: "error",
      });
    } finally {
      setLoadingIds((prev) => prev.filter((loadingId) => loadingId !== id));
    }
  };

  const getStatusDisplay = (dueDateStr: string) => {
    const dueDate = new Date(dueDateStr);
    const today = new Date();
    // Reset time to compare only dates
    today.setHours(0, 0, 0, 0);
    dueDate.setHours(0, 0, 0, 0);

    const diffDays = differenceInDays(dueDate, today);

    if (diffDays < 0) {
      return {
        label: `Terlambat ${Math.abs(diffDays)} hari`,
        color: "text-destructive",
        icon: <IconAlertCircle className="size-4" />,
      };
    } else if (diffDays === 0) {
      return {
        label: "Jatuh tempo hari ini",
        color: "text-amber-500",
        icon: <IconClock className="size-4" />,
      };
    } else if (diffDays <= 3) {
      return {
        label: `Jatuh tempo dlm ${diffDays} hari`,
        color: "text-amber-500",
        icon: <IconClock className="size-4" />,
      };
    } else {
      return {
        label: format(dueDate, "dd MMM yyyy"),
        color: "text-muted-foreground",
        icon: null,
      };
    }
  };

  return (
    <DashboardCard className="relative flex h-fit flex-col rounded-none border-none bg-transparent before:rounded-none md:mt-auto">
      <CardHeader>
        <CardTitle>Tagihan & Langganan</CardTitle>
        <CardDescription>Pengingat tagihan bulanan Anda.</CardDescription>
      </CardHeader>

      <CardContent className="flex-1 overflow-hidden px-4">
        {!activeSubscriptions || activeSubscriptions.length === 0 ? (
          <div className="flex min-h-[200px] items-center justify-center text-center text-muted-foreground">
            <p className="text-sm font-medium">Belum ada tagihan aktif.</p>
          </div>
        ) : (
          <div className="flex flex-col gap-4 pb-16">
            {activeSubscriptions.map((sub) => {
              const status = getStatusDisplay(sub.due_date);
              const isLoading = loadingIds.includes(sub.id);

              return (
                <CardFrame key={sub.id} className="w-full max-w-sm">
                  <Card>
                    <div className="flex items-center justify-between p-4">
                      <div className="flex h-full items-start justify-start gap-3">
                        <div className="flex size-10 items-center justify-center rounded-md bg-muted">
                          <DynamicIcon
                            name={sub.name}
                            fallbackText={sub.name}
                            className="size-5 text-foreground"
                          />
                        </div>
                        <div>
                          <div className="flex items-center gap-2">
                            <h4 className="text-sm font-semibold">
                              {sub.name}
                            </h4>
                            {sub.is_auto_pay && (
                              <span className="rounded bg-primary/10 px-1.5 py-0.5 text-[10px] font-medium text-primary">
                                Auto
                              </span>
                            )}
                          </div>
                          <div
                            className={`mt-0.5 flex items-center gap-1 text-xs ${status.color}`}
                          >
                            {status.icon}
                            <span>{status.label}</span>
                          </div>
                        </div>
                      </div>
                      <Button variant="ghost" size="icon-sm">
                        <IconChevronRight />
                      </Button>
                    </div>
                  </Card>
                  <CardFrameFooter className="relative flex items-center justify-between py-1.5">
                    <span className="text-sm font-semibold tabular-nums">
                      Rp {sub.amount.toLocaleString("id-ID")}
                      <span className="ml-1 text-xs font-normal text-muted-foreground">
                        /{" "}
                        {sub.frequency === "daily"
                          ? "hari"
                          : sub.frequency === "weekly"
                            ? "mgg"
                            : sub.frequency === "yearly"
                              ? "thn"
                              : "bln"}
                      </span>
                    </span>
                    <Button
                      size="sm"
                      variant="outline"
                      disabled={isLoading}
                      onClick={() => handleMarkAsPaid(sub.id, sub.name)}
                    >
                      {isLoading ? (
                        "..."
                      ) : (
                        <>
                          <IconCheck className="mr-1 size-4" /> Paid
                        </>
                      )}
                    </Button>
                  </CardFrameFooter>
                </CardFrame>
              );
            })}
          </div>
        )}

        {activeSubscriptions && activeSubscriptions.length > 0 && (
          <div className="absolute inset-x-0 bottom-0 flex h-16 items-center justify-center bg-background mask-t-from-30%">
            <Button
              className="relative"
              variant="ghost"
              render={<a href="/dashboard/subscriptions" />}
            >
              Kelola Semua
              <IconArrowRight aria-hidden="true" />
            </Button>
          </div>
        )}
      </CardContent>
    </DashboardCard>
  );
}
