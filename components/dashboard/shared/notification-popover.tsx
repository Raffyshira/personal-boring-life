"use client";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  Popover,
  PopoverPopup,
  PopoverTitle,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Skeleton } from "@/components/ui/skeleton";

import { useEffect } from "react";
import {
  IconAlertCircle,
  IconAlertTriangle,
  IconBell,
  IconX,
} from "@tabler/icons-react";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { useRouter } from "next/navigation";
import { formatDistanceToNow } from "date-fns";
import { useNotificationStore } from "@/store/notification-store";
import { toastManager } from "@/components/ui/toast";
import { id } from "date-fns/locale";

import { useMediaQuery } from "@/hooks/use-media-query";

// Helper for UI styling based on notification type
function getNotificationUI(notification: any) {
  // Gunakan title dari metadata jika ada, jika tidak fallback ke mapping type
  let title = notification.metadata?.title;
  let icon = <IconBell className="size-5" />;
  let colorClass = "bg-blue-100 text-primary";

  if (
    notification.type === "upcoming_bill" ||
    notification.type === "overdue_bill"
  ) {
    title = title || "Tagihan";
    if (notification.type === "upcoming_bill") {
      icon = <IconAlertTriangle className="size-5" />;
      colorClass = "bg-amber-100 text-warning";
    } else {
      icon = <IconAlertCircle className="size-5" />;
      colorClass = "bg-red-100 text-destructive";
    }
  } else {
    // Default fallback
    title = title || "Sistem";
  }

  return { title, icon, colorClass };
}

export function NotificationPopover() {
  const router = useRouter();
  const isDesktop = useMediaQuery("(min-width: 768px)");

  const {
    notifications,
    isLoading,
    fetchNotifications,
    markAsRead,
    markAllAsRead,
    deleteNotification,
    subscribeToRealtime,
    unsubscribeFromRealtime,
  } = useNotificationStore();

  useEffect(() => {
    fetchNotifications();
    subscribeToRealtime();

    return () => {
      unsubscribeFromRealtime();
    };
  }, []);

  const unreadCount = notifications.filter((n) => !n.is_read).length;
  const displayNotifications = notifications.slice(0, 5);

  const handleMarkAllAsRead = async () => {
    try {
      await markAllAsRead();
    } catch (e) {
      toastManager.add({
        type: "error",
        title: "Error",
        description: "Gagal menandai semua sudah dibaca.",
      });
    }
  };

  const handleNotificationClick = async (notification: any) => {
    try {
      if (!notification.is_read) {
        await markAsRead(notification.id);
      }
    } catch (e) {
      console.error("Gagal menandai telah dibaca:", e);
    }

    // Dynamic routing
    // if (
    //   notification.type === "upcoming_bill" ||
    //   notification.type === "overdue_bill"
    // ) {
    //   router.push("/dashboard/subscriptions");
    // } else if (notification.link) {
    //   router.push(notification.link);
    // } else {
    //   router.push("/dashboard/notifications");
    // }
  };

  const handleDeleteNotification = async (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    try {
      await deleteNotification(id);
    } catch (err) {
      toastManager.add({
        type: "error",
        title: "Error",
        description: "Gagal menghapus notifikasi.",
      });
    }
  };

  return (
    <Popover>
      <PopoverTrigger
        render={
          <Button aria-label="Notifications" size="icon-sm" variant="outline" />
        }
      >
        <IconBell aria-hidden="true" />
        {unreadCount > 0 && (
          <Badge className="absolute -top-2 left-full min-w-5 -translate-x-1/2 rounded-full px-1 text-xs">
            {unreadCount > 99 ? "99+" : unreadCount}
          </Badge>
        )}
      </PopoverTrigger>
      <PopoverPopup
        className="flex w-72 flex-col md:w-90"
        align={isDesktop ? "end" : "center"}
      >
        <div className="flex h-full w-full flex-col">
          <div className="sticky -top-4 z-10 -mx-4 -mt-4 mb-2 border-b bg-popover px-4 py-2">
            <div className="flex items-center justify-between">
              <PopoverTitle className="text-sm font-medium">
                Notifications
              </PopoverTitle>
              {unreadCount > 0 && (
                <button
                  className="text-xs font-medium hover:underline"
                  onClick={handleMarkAllAsRead}
                  type="button"
                >
                  Mark all as read
                </button>
              )}
            </div>
          </div>

          <div className="-mx-4 flex max-h-[350px] flex-col overflow-y-auto">
            {isLoading ? (
              // Skeleton Loading
              Array.from({ length: 3 }).map((_, i) => (
                <div key={i} className="flex flex-row items-start gap-2 p-2">
                  <Skeleton className="size-8 shrink-0 rounded-md" />
                  <div className="mt-1 flex w-full flex-col gap-1.5">
                    <div className="flex items-center justify-between">
                      <Skeleton className="h-3 w-16" />
                      <Skeleton className="h-2 w-10" />
                    </div>
                    <Skeleton className="h-3 w-full" />
                    <Skeleton className="h-3 w-3/4" />
                  </div>
                </div>
              ))
            ) : notifications.length === 0 ? (
              <div className="p-4 text-center text-sm text-muted-foreground">
                Belum ada notifikasi.
              </div>
            ) : (
              displayNotifications.map((notification) => {
                const { title, icon, colorClass } =
                  getNotificationUI(notification);

                return (
                  <div
                    key={notification.id}
                    onClick={() => handleNotificationClick(notification)}
                    className={cn(
                      "relative flex cursor-pointer items-center px-1 not-first:border-t hover:bg-accent",
                      !notification.is_read ? "" : ""
                    )}
                  >
                    <div className="flex flex-1 flex-row items-start gap-2 p-2">
                      <div className={cn("mt-0.5 rounded-md p-1", colorClass)}>
                        {icon}
                      </div>
                      <div className="flex w-full flex-col pr-1">
                        <div className="flex flex-row items-center justify-between">
                          <p className="text-xs font-medium">{title}</p>
                          <div className="flex items-center gap-1.5 py-1">
                            <span className="text-[10px] font-light text-muted-foreground">
                              {formatDistanceToNow(
                                new Date(notification.created_at),
                                { addSuffix: true }
                              )}
                            </span>
                            {!notification.is_read && (
                              <>
                                <span className="sr-only">Unread</span>
                                <Dot className="text-primary" />
                              </>
                            )}
                            <button
                              type="button"
                              onClick={(e) =>
                                handleDeleteNotification(e, notification.id)
                              }
                              className="ml-1 h-4 text-muted-foreground transition-colors hover:text-destructive"
                              title="Hapus Notifikasi"
                            >
                              <IconX className="size-4" />
                            </button>
                          </div>
                        </div>

                        <p className="text-xs font-light text-muted-foreground">
                          {notification.message}
                        </p>
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>

          {!isLoading && notifications.length > 0 && (
            <div className="-mx-4 mt-2 -mb-4 border-t bg-popover p-2">
              <Button
                variant="ghost"
                className="w-full rounded-md text-xs text-muted-foreground"
                size="sm"
                onClick={() => router.push("/dashboard/notifications")}
              >
                Lihat Semua Notifikasi ({notifications.length})
              </Button>
            </div>
          )}
        </div>
      </PopoverPopup>
    </Popover>
  );
}

function Dot({ className }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      className={className}
      fill="currentColor"
      height="6"
      viewBox="0 0 6 6"
      width="6"
    >
      <circle cx="3" cy="3" r="3" />
    </svg>
  );
}
