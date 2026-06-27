import { create } from "zustand";
import {
  getTasks,
  createTask as apiCreateTask,
  updateTask as apiUpdateTask,
  deleteTask as apiDeleteTask,
} from "@/app/actions/task";
import { Task, TaskInput } from "@/types/task";
import { createClient } from "@/utils/supabase/client";

interface TaskStore {
  tasks: Task[];
  isLoading: boolean;
  channel: any;
  fetchTasks: () => Promise<void>;
  createTask: (input: TaskInput) => Promise<void>;
  updateTask: (id: string, updates: Partial<TaskInput>) => Promise<void>;
  deleteTask: (id: string) => Promise<void>;
  subscribeToRealtime: () => Promise<void>;
  unsubscribeFromRealtime: () => void;
}

export const useTaskStore = create<TaskStore>((set, get) => ({
  tasks: [],
  isLoading: true,
  channel: null,

  fetchTasks: async () => {
    set({ isLoading: true });
    try {
      const { data } = await getTasks();
      if (data) {
        set({ tasks: data as Task[] });
      }
    } catch (error) {
      console.error("Failed to fetch tasks:", error);
    } finally {
      set({ isLoading: false });
    }
  },

  createTask: async (input) => {
    // Optimistic update can be tricky with IDs, so we might just wait for DB response
    // or create a temporary ID. For simplicity, we'll wait for the response to get the real ID.
    const { data } = await apiCreateTask(input);
    if (data) {
      set((state) => ({
        tasks: [data as Task, ...state.tasks],
      }));
    }
  },

  updateTask: async (id, updates) => {
    // Optimistic update
    set((state) => ({
      tasks: state.tasks.map((t) =>
        t.id === id ? { ...t, ...updates } : t
      ),
    }));

    await apiUpdateTask(id, updates);
  },

  deleteTask: async (id) => {
    // Optimistic update
    set((state) => ({
      tasks: state.tasks.filter((t) => t.id !== id),
    }));

    await apiDeleteTask(id);
  },

  subscribeToRealtime: async () => {
    const state = get();
    if (state.channel) return; // Already subscribed

    const supabase = createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) return;

    const channelName = `realtime_tasks_${Date.now()}`;
    const channel = supabase
      .channel(channelName)
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "tasks",
          filter: `user_id=eq.${user.id}`,
        },
        (payload) => {
          if (payload.eventType === "INSERT") {
            set((s) => {
              if (s.tasks.some((t) => t.id === payload.new.id)) return s;
              return { tasks: [payload.new as Task, ...s.tasks] };
            });
          } else if (payload.eventType === "UPDATE") {
            set((s) => ({
              tasks: s.tasks.map((t) =>
                t.id === payload.new.id ? (payload.new as Task) : t
              ),
            }));
          } else if (payload.eventType === "DELETE") {
            set((s) => ({
              tasks: s.tasks.filter((t) => t.id !== payload.old.id),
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
