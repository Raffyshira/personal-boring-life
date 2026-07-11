import { create } from "zustand";
import { getLabels, createLabel, deleteLabel } from "@/app/actions/label";
import { Label } from "@/types/task";

interface LabelStore {
  labels: Label[];
  isLoading: boolean;
  fetchLabels: () => Promise<void>;
  createLabel: (name: string, color: string) => Promise<void>;
  deleteLabel: (id: string) => Promise<void>;
}

export const useLabelStore = create<LabelStore>((set) => ({
  labels: [],
  isLoading: true,
  fetchLabels: async () => {
    set({ isLoading: true });
    try {
      const { data } = await getLabels();
      if (data) set({ labels: data as Label[] });
    } catch (error) {
      console.error(error);
    } finally {
      set({ isLoading: false });
    }
  },
  createLabel: async (name, color) => {
    const { data } = await createLabel(name, color);
    if (data) {
      set((state) => ({ labels: [...state.labels, data as Label] }));
    }
  },
  deleteLabel: async (id) => {
    set((state) => ({ labels: state.labels.filter((l) => l.id !== id) }));
    await deleteLabel(id);
  },
}));
