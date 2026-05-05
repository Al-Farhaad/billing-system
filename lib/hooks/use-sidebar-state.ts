"use client";

import { create } from "zustand";

interface SidebarStore {
  isCollapsed: boolean;
  setCollapsed: (value: boolean) => void;
  toggle: () => void;
}

const STORAGE_KEY = "farhaad-sidebar";

export const useSidebarState = create<SidebarStore>((set) => ({
  isCollapsed: false,
  setCollapsed: (value) => {
    if (typeof window !== "undefined") {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(value));
    }
    set({ isCollapsed: value });
  },
  toggle: () =>
    set((state) => {
      const next = !state.isCollapsed;
      if (typeof window !== "undefined") {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      }
      return { isCollapsed: next };
    }),
}));

export function initializeSidebarState() {
  if (typeof window === "undefined") {
    return false;
  }

  const stored = window.localStorage.getItem(STORAGE_KEY);
  return stored ? JSON.parse(stored) as boolean : false;
}
