import { create } from "zustand";
import {
  getNotifications,
  markAllAsRead,
  markAsRead,
  deleteNotification,
} from "@/app/actions/notification";
import { createClient } from "@/utils/supabase/client";

interface NotificationStore {
  notifications: any[];
  isLoading: boolean;
  channel: any;
  fetchNotifications: () => Promise<void>;
  markAsRead: (id: string) => Promise<void>;
  markAllAsRead: () => Promise<void>;
  deleteNotification: (id: string) => Promise<void>;
  subscribeToRealtime: () => Promise<void>;
  unsubscribeFromRealtime: () => void;
}

export const useNotificationStore = create<NotificationStore>((set, get) => ({
  notifications: [],
  isLoading: true,
  channel: null,

  fetchNotifications: async () => {
    set({ isLoading: true });
    try {
      const { data } = await getNotifications();
      if (data) {
        set({ notifications: data });
      }
    } catch (error) {
      console.error("Failed to fetch notifications:", error);
    } finally {
      set({ isLoading: false });
    }
  },

  markAsRead: async (id: string) => {
    // Optimistic update
    set((state) => ({
      notifications: state.notifications.map((n) =>
        n.id === id ? { ...n, is_read: true } : n
      ),
    }));

    await markAsRead(id);
  },

  markAllAsRead: async () => {
    // Optimistic update
    set((state) => ({
      notifications: state.notifications.map((n) => ({ ...n, is_read: true })),
    }));

    await markAllAsRead();
  },

  deleteNotification: async (id: string) => {
    // Optimistic update
    set((state) => ({
      notifications: state.notifications.filter((n) => n.id !== id),
    }));

    await deleteNotification(id);
  },

  subscribeToRealtime: async () => {
    const state = get();
    if (state.channel) return; // Already subscribed

    const supabase = createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) return;

    const channel = supabase
      .channel("realtime_notifications")
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "notifications",
          filter: `user_id=eq.${user.id}`,
        },
        (payload) => {
          if (payload.eventType === "INSERT") {
            set((s) => {
              if (s.notifications.some((n) => n.id === payload.new.id))
                return s; // prevent duplicate
              return { notifications: [payload.new, ...s.notifications] };
            });
          } else if (payload.eventType === "UPDATE") {
            set((s) => ({
              notifications: s.notifications.map((n) =>
                n.id === payload.new.id ? payload.new : n
              ),
            }));
          } else if (payload.eventType === "DELETE") {
            set((s) => ({
              notifications: s.notifications.filter(
                (n) => n.id !== payload.old.id
              ),
            }));
          }
        }
      )
      .subscribe();

    set({ channel });
  },

  unsubscribeFromRealtime: () => {
    const { channel } = get();
    if (channel) {
      const supabase = createClient();
      supabase.removeChannel(channel);
      set({ channel: null });
    }
  },
}));
