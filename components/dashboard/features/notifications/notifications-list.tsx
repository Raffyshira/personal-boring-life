import {
  IconBell,
  IconAlertCircle,
  IconAlertTriangle,
  IconTrash,
} from "@tabler/icons-react";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import { formatDistanceToNow } from "date-fns";
import { Button } from "@/components/ui/button";

interface NotificationsListProps {
  isLoading: boolean;
  data: any[];
  onNotificationClick: (notification: any) => void;
  onDeleteNotification?: (id: string) => void;
}

export function NotificationsList({
  isLoading,
  data,
  onNotificationClick,
  onDeleteNotification,
}: NotificationsListProps) {
  if (isLoading) {
    return (
      <div className="flex min-h-[400px] flex-col gap-3">
        {Array.from({ length: 5 }).map((_, i) => (
          <Skeleton key={i} className="h-20 w-full rounded-xl" />
        ))}
      </div>
    );
  }

  if (data.length === 0) {
    return (
      <div className="flex min-h-[400px] flex-col gap-3">
        <div className="flex h-40 items-center justify-center text-sm text-muted-foreground">
          Tidak ada notifikasi ditemukan.
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-[400px] flex-col gap-3">
      {data.map((notification) => (
        <Card
          key={notification.id}
          onClick={() => onNotificationClick(notification)}
          className={cn(
            "group relative flex cursor-pointer flex-row items-center gap-4 overflow-hidden rounded-xl border bg-card px-4 py-4 shadow-sm transition-colors hover:bg-accent/50",
            !notification.is_read ? "border-l-[3px] border-l-foreground" : ""
          )}
        >
          <div
            className={cn(
              "shrink-0 rounded-full p-2",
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
          <div className="flex w-full flex-col gap-1 pr-12 transition-all duration-300">
            <div className="flex items-center justify-between">
              <p className="text-base font-semibold">
                {notification.type === "upcoming_bill" ||
                notification.type === "overdue_bill"
                  ? "Tagihan"
                  : "Sistem"}
              </p>
              <div className="flex items-center gap-2 transition-transform duration-300 group-hover:-translate-x-10">
                <span className="text-xs font-medium text-muted-foreground">
                  {formatDistanceToNow(new Date(notification.created_at), {
                    addSuffix: true,
                  })}
                </span>
                {!notification.is_read && (
                  <div className="size-2 rounded-full bg-foreground" />
                )}
              </div>
            </div>
            <p className="text-sm text-muted-foreground">
              {notification.message}
            </p>
          </div>

          {onDeleteNotification && (
            <div className="absolute top-1/2 right-4 translate-x-8 -translate-y-1/2 opacity-0 transition-all duration-300 ease-out group-hover:translate-x-0 group-hover:opacity-100">
              <Button
                variant="ghost"
                size="icon"
                className="size-8 text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
                onClick={(e) => {
                  e.stopPropagation();
                  onDeleteNotification(notification.id);
                }}
              >
                <IconTrash className="size-4" />
              </Button>
            </div>
          )}
        </Card>
      ))}
    </div>
  );
}
