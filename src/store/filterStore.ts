import { create } from "zustand";

interface FilterState {
  selectedCategory: string | null;
  setSelectedCategory: (category: string | null) => void;
}

export const useFilterStore = create<FilterState>((set) => ({
  selectedCategory: null,
  setSelectedCategory: (category) => set({ selectedCategory: category }),
}));
