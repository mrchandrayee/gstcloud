"use client"

import { create } from "zustand"
import type {
  AuthUser, WorkspaceMembership, WorkspaceContext, WorkspaceType,
  Organization, Environment, AccountantClient,
} from "@/types/workspace"
import type { ApiMembership, ApiMeResponse } from "@/lib/api"
import { apiRequest } from "@/lib/api"

// Empty compatibility exports: demo fixtures were removed. Screens must load real API data.
export const MOCK_ORGANIZATIONS: Record<string, Organization> = {}
export const MOCK_CLIENTS: AccountantClient[] = []

interface WorkspaceStore {
  isAuthenticated: boolean
  isHydrated: boolean
  user: AuthUser | null
  activeWorkspace: WorkspaceContext | null
  sidebarOpen: boolean
  hydrateFromServer: (payload: ApiMeResponse | null) => void
  login: (user: AuthUser, targetWorkspace?: WorkspaceType) => void
  logout: () => void
  switchWorkspace: (membership: WorkspaceMembership) => void
  setEnvironment: (env: Environment) => void
  setActiveClient: (clientId: string, clientName: string, clientGstin: string) => void
  clearActiveClient: () => void
  toggleSidebar: () => void
  setSidebarOpen: (open: boolean) => void
  setLastVisitedPath: (path: string) => void
  getMemberships: () => WorkspaceMembership[]
  getActiveOrg: () => Organization | null
  hasMultipleWorkspaces: () => boolean
  canAccess: (workspaceType: WorkspaceType) => boolean
}

function mapMembership(row: ApiMembership): WorkspaceMembership {
  return {
    id: row.membership_id,
    workspaceType: row.workspace_type,
    organizationId: row.organization_id,
    organizationName: row.organization_name,
    role: row.role,
    plan: row.plan,
    isActive: true,
    joinedAt: row.created_at,
  }
}

function buildContext(membership: WorkspaceMembership, environment: Environment = "sandbox"): WorkspaceContext {
  return {
    workspaceType: membership.workspaceType,
    membership,
    organization: {
      id: membership.organizationId,
      name: membership.organizationName,
      legalName: membership.organizationName,
      plan: membership.plan,
      type: membership.workspaceType,
      createdAt: membership.joinedAt,
      billingOwnerId: "",
      gstinCount: 0,
      gstinLimit: 0,
      irnUsed: 0,
      irnLimit: 0,
      seatCount: 0,
      seatLimit: 0,
    },
    environment,
  }
}

function chooseMembership(memberships: WorkspaceMembership[], target?: WorkspaceType) {
  return (target ? memberships.find((item) => item.workspaceType === target) : undefined) || memberships[0]
}

export const useWorkspaceStore = create<WorkspaceStore>()((set, get) => ({
  isAuthenticated: false,
  isHydrated: false,
  user: null,
  activeWorkspace: null,
  sidebarOpen: true,

  hydrateFromServer: (payload) => {
    if (!payload?.user) {
      set({ isAuthenticated: false, isHydrated: true, user: null, activeWorkspace: null })
      return
    }
    const memberships = payload.memberships.map(mapMembership)
    const user: AuthUser = {
      id: payload.user.id,
      name: payload.user.full_name,
      email: payload.user.email,
      mobile: payload.user.mobile,
      createdAt: payload.user.created_at,
      workspaceMemberships: memberships,
    }
    const membership = chooseMembership(memberships)
    set({
      isAuthenticated: true,
      isHydrated: true,
      user,
      activeWorkspace: membership ? buildContext(membership) : null,
    })
  },

  login: (user, targetWorkspace) => {
    const memberships = user.workspaceMemberships.filter((membership) => membership.isActive)
    const membership = chooseMembership(memberships, targetWorkspace)
    set({ isAuthenticated: true, isHydrated: true, user, activeWorkspace: membership ? buildContext(membership) : null })
  },

  logout: () => {
    void apiRequest<{ success: true }>("/api/auth/logout", { method: "POST" }).catch(() => undefined)
    set({ isAuthenticated: false, isHydrated: true, user: null, activeWorkspace: null })
  },

  switchWorkspace: (membership) => {
    const current = get().activeWorkspace
    set({ activeWorkspace: buildContext(membership, current?.environment ?? "sandbox") })
  },
  setEnvironment: (environment) => {
    const current = get().activeWorkspace
    if (current) set({ activeWorkspace: { ...current, environment } })
  },
  setActiveClient: (activeClientId, activeClientName, activeClientGstin) => {
    const current = get().activeWorkspace
    if (current) set({ activeWorkspace: { ...current, activeClientId, activeClientName, activeClientGstin } })
  },
  clearActiveClient: () => {
    const current = get().activeWorkspace
    if (current) set({ activeWorkspace: { ...current, activeClientId: undefined, activeClientName: undefined, activeClientGstin: undefined } })
  },
  toggleSidebar: () => set((state) => ({ sidebarOpen: !state.sidebarOpen })),
  setSidebarOpen: (sidebarOpen) => set({ sidebarOpen }),
  setLastVisitedPath: (path) => {
    const current = get().activeWorkspace
    if (current) {
      const membership = { ...current.membership, lastVisitedPath: path }
      set({ activeWorkspace: { ...current, membership } })
    }
  },
  getMemberships: () => get().user?.workspaceMemberships.filter((membership) => membership.isActive) ?? [],
  getActiveOrg: () => get().activeWorkspace?.organization ?? null,
  hasMultipleWorkspaces: () => get().getMemberships().length > 1,
  canAccess: (workspaceType) => get().user?.workspaceMemberships.some((membership) => membership.workspaceType === workspaceType && membership.isActive) ?? false,
}))
