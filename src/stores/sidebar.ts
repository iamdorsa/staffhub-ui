import { create } from "zustand";

interface SidebarState {
  isOpen: boolean;
  isCollapsed: boolean;
  toggle: () => void;
  open: () => void;
  close: () => void;
  toggleCollapse: () => void;
}

export const useSidebarStore = create<SidebarState>((set) => ({
  isOpen: false,
  isCollapsed: localStorage.getItem("sidebar-collapsed") === "true",
  toggle: () => set((s) => ({ isOpen: !s.isOpen })),
  open: () => set({ isOpen: true }),
  close: () => set({ isOpen: false }),
  toggleCollapse: () =>
    set((s) => {
      const next = !s.isCollapsed;
      localStorage.setItem("sidebar-collapsed", String(next));
      return { isCollapsed: next };
    }),
}));
