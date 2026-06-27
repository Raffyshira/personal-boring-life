"use client";

import { useState, useEffect } from "react";
import { Frame, FramePanel } from "@/components/ui/frame";
import { Tabs, TabsList, TabsTab } from "@/components/ui/tabs";
import {
  getPaginatedNotifications,
  markAllAsRead,
  markAsRead,
} from "@/app/actions/notification";
import { toastManager } from "@/components/ui/toast";
import { useRouter } from "next/navigation";
import {
  NotificationsHeader,
  NotificationsFilters,
  NotificationsList,
  NotificationsPagination,
} from "@/components/dashboard/features/notifications";
import { TimeRangeType } from "@/components/dashboard/features/notifications/notifications-filters";

export function NotificationsView() {
  const router = useRouter();
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [timeRange, setTimeRange] = useState<TimeRangeType>("Semua Waktu");
  const [status, setStatus] = useState<"all" | "unread" | "read">("all");
  const [page, setPage] = useState(1);
  const limit = 10;

  const [data, setData] = useState<any[]>([]);
  const [totalCount, setTotalCount] = useState(0);
  const [isLoading, setIsLoading] = useState(true);

  // Debounce search
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search);
      setPage(1); // Reset page on search change
    }, 500);
    return () => clearTimeout(timer);
  }, [search]);

  const fetchData = async () => {
    setIsLoading(true);
    try {
      const res = await getPaginatedNotifications({
        page,
        limit,
        search: debouncedSearch,
        status,
        timeRange,
      });
      if (res.error) {
        toastManager.add({
          type: "error",
          title: "Error",
          description: res.error,
        });
      } else {
        setData(res.data || []);
        setTotalCount(res.count || 0);
      }
    } catch (e) {
      toastManager.add({
        type: "error",
        title: "Error",
        description: "Failed to fetch notifications",
      });
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [debouncedSearch, timeRange, status, page]);

  const handleTabChange = (val: string | null) => {
    if (!val) return;
    setStatus(val as any);
    setPage(1);
  };

  const handleMarkAllAsRead = async () => {
    try {
      await markAllAsRead();
      // Optimistic update local state without refetching (Graceful degradation)
      setData((prev) => prev.map((n) => ({ ...n, is_read: true })));
      toastManager.add({
        type: "success",
        title: "Sukses",
        description: "Semua notifikasi ditandai sudah dibaca.",
      });
    } catch (e) {
      toastManager.add({
        type: "error",
        title: "Error",
        description: "Gagal menandai semua sudah dibaca.",
      });
    }
  };

  const handleNotificationClick = async (notification: any) => {
    if (!notification.is_read) {
      try {
        await markAsRead(notification.id);
        setData((prev) =>
          prev.map((n) =>
            n.id === notification.id ? { ...n, is_read: true } : n
          )
        );
      } catch (e) {
        console.error(e);
      }
    }

    if (
      notification.type === "upcoming_bill" ||
      notification.type === "overdue_bill"
    ) {
      router.push("/dashboard/subscriptions");
    } else if (notification.link) {
      router.push(notification.link);
    }
  };

  return (
    <Frame>
      <div className="flex flex-1 flex-col gap-4">
        <FramePanel>
          <NotificationsHeader onMarkAllAsRead={handleMarkAllAsRead} />

          <NotificationsFilters
            search={search}
            onSearchChange={setSearch}
            timeRange={timeRange}
            onTimeRangeChange={(val) => {
              setTimeRange(val);
              setPage(1);
            }}
          />

          <Tabs value={status} onValueChange={handleTabChange}>
            <div className="border-b">
              <TabsList variant="underline">
                <TabsTab value="all">Semua</TabsTab>
                <TabsTab value="unread">Belum Dibaca</TabsTab>
                <TabsTab value="read">Sudah Dibaca</TabsTab>
              </TabsList>
            </div>

            <NotificationsList
              isLoading={isLoading}
              data={data}
              onNotificationClick={handleNotificationClick}
            />

            {!isLoading && (
              <NotificationsPagination
                page={page}
                totalCount={totalCount}
                limit={limit}
                onPageChange={setPage}
              />
            )}
          </Tabs>
        </FramePanel>
      </div>
    </Frame>
  );
}
