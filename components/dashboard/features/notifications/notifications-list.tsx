import { IconBell, IconAlertCircle, IconAlertTriangle } from "@tabler/icons-react";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import { formatDistanceToNow } from "date-fns";

interface NotificationsListProps {
  isLoading: boolean;
  data: any[];
  onNotificationClick: (notification: any) => void;
}

export function NotificationsList({
  isLoading,
  data,
  onNotificationClick,
}: NotificationsListProps) {
  if (isLoading) {
    return (
      <div className="mt-4 flex min-h-[400px] flex-col gap-3">
        {Array.from({ length: 5 }).map((_, i) => (
          <Skeleton key={i} className="h-20 w-full rounded-lg" />
        ))}
      </div>
    );
  }

  if (data.length === 0) {
    return (
      <div className="mt-4 flex min-h-[400px] flex-col gap-3">
        <div className="flex h-40 items-center justify-center text-sm text-muted-foreground">
          Tidak ada notifikasi ditemukan.
        </div>
      </div>
    );
  }

  return (
    <div className="mt-4 flex min-h-[400px] flex-col gap-3">
      {data.map((notification) => (
        <Card
          key={notification.id}
          onClick={() => onNotificationClick(notification)}
          className={cn(
            "relative flex cursor-pointer flex-row items-center gap-4 px-4 py-3 shadow-none transition-colors hover:bg-accent/50",
            !notification.is_read
              ? "border border-primary/20 bg-primary/5"
              : "border bg-card"
          )}
        >
          <div
            className={cn(
              "rounded-full p-2",
              notification.type === "upcoming_bill"
                ? "bg-amber-100 text-warning"
                : notification.type === "overdue_bill"
                  ? "bg-red-100 text-destructive"
                  : "bg-blue-100 text-primary"
            )}
          >
            {notification.type === "upcoming_bill" ? (
              <IconAlertTriangle className="size-5" />
            ) : notification.type === "overdue_bill" ? (
              <IconAlertCircle className="size-5" />
            ) : (
              <IconBell className="size-5" />
            )}
          </div>
          <div className="flex w-full flex-col gap-1">
            <div className="flex items-center justify-between">
              <p className="text-sm font-semibold">
                {notification.type === "upcoming_bill" ||
                notification.type === "overdue_bill"
                  ? "Tagihan"
                  : "Sistem"}
              </p>
              <span className="text-xs text-muted-foreground">
                {formatDistanceToNow(new Date(notification.created_at), {
                  addSuffix: true,
                })}
              </span>
            </div>
            <p className="text-sm text-muted-foreground">
              {notification.message}
            </p>
          </div>
          {!notification.is_read && (
            <div className="absolute top-1/2 right-4 size-2 -translate-y-1/2 rounded-full bg-primary" />
          )}
        </Card>
      ))}
    </div>
  );
}
