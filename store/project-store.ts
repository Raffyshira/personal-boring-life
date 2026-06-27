import { create } from "zustand";
import {
  getProjects,
  createProject as apiCreateProject,
  updateProject as apiUpdateProject,
  deleteProject as apiDeleteProject,
} from "@/app/actions/project";
import { Project, ProjectInput } from "@/types/task";
import { createClient } from "@/utils/supabase/client";

interface ProjectStore {
  projects: Project[];
  isLoading: boolean;
  channel: any;
  fetchProjects: () => Promise<void>;
  createProject: (input: ProjectInput) => Promise<void>;
  updateProject: (id: string, updates: Partial<ProjectInput>) => Promise<void>;
  deleteProject: (id: string) => Promise<void>;
  subscribeToRealtime: () => Promise<void>;
  unsubscribeFromRealtime: () => void;
  isDialogOpen: boolean;
  setDialogOpen: (open: boolean) => void;
}

export const useProjectStore = create<ProjectStore>((set, get) => ({
  projects: [],
  isLoading: true,
  channel: null,
  isDialogOpen: false,
  setDialogOpen: (open) => set({ isDialogOpen: open }),

  fetchProjects: async () => {
    set({ isLoading: true });
    try {
      const { data } = await getProjects();
      if (data) {
        set({ projects: data as Project[] });
      }
    } catch (error) {
      console.error("Failed to fetch projects:", error);
    } finally {
      set({ isLoading: false });
    }
  },

  createProject: async (input) => {
    const { data } = await apiCreateProject(input);
    if (data) {
      set((state) => ({
        projects: [data as Project, ...state.projects],
      }));
    }
  },

  updateProject: async (id, updates) => {
    set((state) => ({
      projects: state.projects.map((p) =>
        p.id === id ? { ...p, ...updates } : p
      ),
    }));

    await apiUpdateProject(id, updates);
  },

  deleteProject: async (id) => {
    set((state) => ({
      projects: state.projects.filter((p) => p.id !== id),
    }));

    await apiDeleteProject(id);
  },

  subscribeToRealtime: async () => {
    const state = get();
    if (state.channel) return;

    const supabase = createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) return;

    const channelName = `realtime_projects_${Date.now()}`;
    const channel = supabase
      .channel(channelName)
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "projects",
          filter: `user_id=eq.${user.id}`,
        },
        (payload) => {
          if (payload.eventType === "INSERT") {
            set((s) => {
              if (s.projects.some((p) => p.id === payload.new.id)) return s;
              return { projects: [payload.new as Project, ...s.projects] };
            });
          } else if (payload.eventType === "UPDATE") {
            set((s) => ({
              projects: s.projects.map((p) =>
                p.id === payload.new.id ? { ...p, ...payload.new } : p
              ),
            }));
          } else if (payload.eventType === "DELETE") {
            set((s) => ({
              projects: s.projects.filter((p) => p.id !== payload.old.id),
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
      createClient().removeChannel(channel);
      set({ channel: null });
    }
  },
}));
