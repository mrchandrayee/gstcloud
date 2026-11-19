import { create } from "zustand"
import { Environment } from "@/types"

interface AppState {
  environment: Environment
  sidebarOpen: boolean
  user: {
    id: string
    name: string
    email: string
    role: string
  } | null
  setEnvironment: (environment: Environment) => void
  setSidebarOpen: (open: boolean) => void
  toggleSidebar: () => void
  setUser: (user: AppState["user"]) => void
  logout: () => void
}

export const useAppStore = create<AppState>((set) => ({
  environment: "sandbox",
  sidebarOpen: true,
  user: {
    id: "1",
    name: "Chandrayee Singh",
    email: "chandrayee@acmetech.com",
    role: "super_admin",
  },
  setEnvironment: (environment) => set({ environment }),
  setSidebarOpen: (open) => set({ sidebarOpen: open }),
  toggleSidebar: () => set((state) => ({ sidebarOpen: !state.sidebarOpen })),
  setUser: (user) => set({ user }),
  logout: () => set({ user: null }),
}))
