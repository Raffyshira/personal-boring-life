import { create } from "zustand";
import {
  getTasks,
  createTask as apiCreateTask,
  updateTask as apiUpdateTask,
  deleteTask as apiDeleteTask,
} from "@/app/actions/task";
import {
  createSubTask as apiCreateSubTask,
  updateSubTask as apiUpdateSubTask,
  deleteSubTask as apiDeleteSubTask,
} from "@/app/actions/sub-task";
import {
  addLabelToTask as apiAddLabelToTask,
  removeLabelFromTask as apiRemoveLabelFromTask,
} from "@/app/actions/label";
import { TaskWithRelations, TaskInput, Task, SubTask } from "@/types/task";

interface TaskStore {
  tasks: TaskWithRelations[];
  isLoading: boolean;
  fetchTasks: () => Promise<void>;
  createTask: (input: TaskInput) => Promise<void>;
  updateTask: (id: string, updates: Partial<TaskInput>) => Promise<void>;
  deleteTask: (id: string) => Promise<void>;
  addSubTask: (taskId: string, name: string) => Promise<void>;
  toggleSubTask: (
    taskId: string,
    subTaskId: string,
    is_completed: boolean
  ) => Promise<void>;
  deleteSubTask: (taskId: string, subTaskId: string) => Promise<void>;
  addLabelToTask: (taskId: string, labelId: string) => Promise<void>;
  removeLabelFromTask: (taskId: string, labelId: string) => Promise<void>;
  toggleTaskPriority: (taskId: string, is_priority: boolean) => Promise<void>;
}

export const useTaskStore = create<TaskStore>((set, get) => ({
  tasks: [],
  isLoading: true,

  fetchTasks: async () => {
    set({ isLoading: true });
    try {
      const { data } = await getTasks();
      if (data) {
        set({ tasks: data as TaskWithRelations[] });
      }
    } catch (error) {
      console.error("Failed to fetch tasks:", error);
    } finally {
      set({ isLoading: false });
    }
  },

  createTask: async (input) => {
    try {
      await apiCreateTask(input);
      // Refetch so we get the fully joined row (project, assignees, etc.)
      // exactly as the server/RLS would return it, rather than trusting
      // the raw create response shape.
      await get().fetchTasks();
    } catch (error) {
      console.error("Failed to create task:", error);
    }
  },

  updateTask: async (id, updates) => {
    const previousTasks = get().tasks;

    // Optimistic update for instant feedback; corrected by refetch below.
    set((state) => ({
      tasks: state.tasks.map((t) => (t.id === id ? { ...t, ...updates } : t)),
    }));

    try {
      const response = await apiUpdateTask(id, updates);
      if (response?.error) throw new Error(response.error);
    } catch (error) {
      console.error("Failed to update task:", error);
      set({ tasks: previousTasks }); // rollback
    }
  },

  deleteTask: async (id) => {
    const previousTasks = get().tasks;

    set((state) => ({
      tasks: state.tasks.filter((t) => t.id !== id),
    }));

    try {
      const response = await apiDeleteTask(id);
      if (response?.error) throw new Error(response.error);
    } catch (error) {
      console.error("Failed to delete task:", error);
      set({ tasks: previousTasks }); // rollback
    }
  },

  addSubTask: async (taskId, name) => {
    try {
      const response = await apiCreateSubTask(taskId, name);
      if (response?.error) throw new Error(response.error);
      
      if (response?.data) {
        set((state) => ({
          tasks: state.tasks.map((t) =>
            t.id === taskId
              ? { ...t, sub_tasks: [...(t.sub_tasks || []), response.data] }
              : t
          ),
        }));
      }
    } catch (error) {
      console.error("Failed to add sub-task:", error);
    }
  },

  toggleSubTask: async (taskId, subTaskId, is_completed) => {
    const previousTasks = get().tasks;

    set((state) => ({
      tasks: state.tasks.map((t) =>
        t.id === taskId
          ? {
              ...t,
              sub_tasks: t.sub_tasks?.map((st) =>
                st.id === subTaskId ? { ...st, is_completed } : st
              ),
            }
          : t
      ),
    }));

    try {
      const response = await apiUpdateSubTask(subTaskId, { is_completed });
      if (response?.error) throw new Error(response.error);
    } catch (error) {
      console.error("Failed to toggle sub-task:", error);
      set({ tasks: previousTasks }); // rollback
    }
  },

  deleteSubTask: async (taskId, subTaskId) => {
    const previousTasks = get().tasks;

    set((state) => ({
      tasks: state.tasks.map((t) =>
        t.id === taskId
          ? {
              ...t,
              sub_tasks: t.sub_tasks?.filter((st) => st.id !== subTaskId),
            }
          : t
      ),
    }));

    try {
      const response = await apiDeleteSubTask(subTaskId);
      if (response?.error) throw new Error(response.error);
    } catch (error) {
      console.error("Failed to delete sub-task:", error);
      set({ tasks: previousTasks }); // rollback
    }
  },

  addLabelToTask: async (taskId, labelId) => {
    const previousTasks = get().tasks;
    // Note: We don't have the label payload in memory for optimistic UI right now,
    // so we'll just wait for the server roundtrip, or fetch it immediately.
    try {
      await apiAddLabelToTask(taskId, labelId);
      await get().fetchTasks();
    } catch (error) {
      console.error("Failed to add label to task:", error);
      set({ tasks: previousTasks });
    }
  },

  removeLabelFromTask: async (taskId, labelId) => {
    const previousTasks = get().tasks;
    set((state) => ({
      tasks: state.tasks.map((t) =>
        t.id === taskId
          ? {
              ...t,
              task_labels: t.task_labels?.filter((tl) => tl.labels.id !== labelId),
            }
          : t
      ),
    }));

    try {
      const response = await apiRemoveLabelFromTask(taskId, labelId);
      if (response?.error) throw new Error(response.error);
    } catch (error) {
      console.error("Failed to remove label from task:", error);
      set({ tasks: previousTasks });
    }
  },

  toggleTaskPriority: async (taskId, is_priority) => {
    const previousTasks = get().tasks;

    set((state) => ({
      tasks: state.tasks.map((t) =>
        t.id === taskId ? { ...t, is_priority } : t
      ),
    }));

    try {
      const response = await apiUpdateTask(taskId, { is_priority });
      if (response?.error) throw new Error(response.error);
    } catch (error) {
      console.error("Failed to toggle task priority:", error);
      set({ tasks: previousTasks }); // rollback
    }
  }
}));
