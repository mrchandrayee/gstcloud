"use client"
import { create } from "zustand"
import { persist } from "zustand/middleware"
import {
  AuthUser,
  WorkspaceMembership,
  WorkspaceContext,
  WorkspaceType,
  Organization,
  Environment,
  AccountantClient,
} from "@/types/workspace"

// ─── Mock data lives here for Phase 2A ─────────────────────────────────────

export const MOCK_USER: AuthUser = {
  id: "usr_001",
  name: "Chandrayee Singh",
  email: "chandrayee@acmetech.com",
  mobile: "9876543210",
  createdAt: "2024-01-01",
  workspaceMemberships: [
    {
      id: "mem_001",
      workspaceType: "business",
      organizationId: "org_biz_001",
      organizationName: "ACME Technologies Pvt Ltd",
      role: "owner",
      plan: "growth",
      isActive: true,
      joinedAt: "2024-01-01",
    },
    {
      id: "mem_002",
      workspaceType: "accountant",
      organizationId: "org_acc_001",
      organizationName: "Sharma & Associates",
      role: "principal",
      plan: "growth",
      isActive: true,
      joinedAt: "2024-01-01",
    },
    {
      id: "mem_003",
      workspaceType: "developer",
      organizationId: "org_dev_001",
      organizationName: "TechSoft ERP Integration",
      role: "owner",
      plan: "growth",
      isActive: true,
      joinedAt: "2024-01-01",
    },
  ],
}

export const MOCK_ORGANIZATIONS: Record<string, Organization> = {
  org_biz_001: {
    id: "org_biz_001",
    name: "ACME Technologies Pvt Ltd",
    legalName: "ACME Technologies Private Limited",
    tradeName: "ACME Tech",
    gstin: "27AABCU9603R1ZM",
    state: "Maharashtra",
    plan: "growth",
    type: "business",
    createdAt: "2024-01-01",
    billingOwnerId: "usr_001",
    gstinCount: 2,
    gstinLimit: 25,
    irnUsed: 847,
    irnLimit: 10000,
    seatCount: 3,
    seatLimit: 5,
  },
  org_acc_001: {
    id: "org_acc_001",
    name: "Sharma & Associates",
    legalName: "Sharma & Associates (CA Firm)",
    plan: "growth",
    type: "accountant",
    state: "Maharashtra",
    createdAt: "2023-06-01",
    billingOwnerId: "usr_001",
    gstinCount: 24,
    gstinLimit: 25,
    irnUsed: 1420,
    irnLimit: 10000,
    seatCount: 4,
    seatLimit: 5,
  },
  org_dev_001: {
    id: "org_dev_001",
    name: "TechSoft ERP Integration",
    plan: "growth",
    type: "developer",
    state: "Karnataka",
    createdAt: "2023-11-01",
    billingOwnerId: "usr_001",
    gstinCount: 2,
    gstinLimit: 25,
    irnUsed: 1247,
    irnLimit: 10000,
    seatCount: 2,
    seatLimit: 5,
  },
}

export const MOCK_CLIENTS: AccountantClient[] = [
  {
    id: "client_001",
    organizationId: "org_acc_001",
    clientName: "ACME Technologies Pvt Ltd",
    clientGstin: "27AABCU9603R1ZM",
    clientEmail: "accounts@acmetech.com",
    clientMobile: "9876543210",
    clientState: "Maharashtra",
    delegationStatus: "active",
    gstinCount: 2,
    invoicesThisMonth: 23,
    lastActivity: "2024-01-15",
    addedAt: "2023-06-01",
  },
  {
    id: "client_002",
    organizationId: "org_acc_001",
    clientName: "Sunrise Traders Pvt Ltd",
    clientGstin: "29AAFCD5862R1ZR",
    clientEmail: "gst@sunrise.com",
    clientMobile: "9123456789",
    clientState: "Karnataka",
    delegationStatus: "active",
    gstinCount: 1,
    invoicesThisMonth: 18,
    lastActivity: "2024-01-14",
    addedAt: "2023-07-15",
  },
  {
    id: "client_003",
    organizationId: "org_acc_001",
    clientName: "Metro Retail Ltd",
    clientGstin: "07AAGFF2194N1Z1",
    clientEmail: "tax@metroretail.com",
    clientState: "Delhi",
    delegationStatus: "active",
    gstinCount: 3,
    invoicesThisMonth: 41,
    lastActivity: "2024-01-13",
    addedAt: "2023-08-10",
  },
  {
    id: "client_004",
    organizationId: "org_acc_001",
    clientName: "Global Traders Pvt Ltd",
    clientGstin: "24AABCG1234R1ZP",
    clientEmail: "accounts@globaltraders.com",
    clientState: "Gujarat",
    delegationStatus: "pending",
    gstinCount: 1,
    invoicesThisMonth: 0,
    addedAt: "2024-01-10",
  },
]

// ─── Store definition ────────────────────────────────────────────────────────

interface WorkspaceStore {
  // Auth
  isAuthenticated: boolean
  user: AuthUser | null

  // Active workspace context
  activeWorkspace: WorkspaceContext | null

  // Sidebar state
  sidebarOpen: boolean

  // Actions
  login: (user: AuthUser, targetWorkspace?: WorkspaceType) => void
  logout: () => void
  switchWorkspace: (membership: WorkspaceMembership) => void
  setEnvironment: (env: Environment) => void
  setActiveClient: (clientId: string, clientName: string, clientGstin: string) => void
  clearActiveClient: () => void
  toggleSidebar: () => void
  setSidebarOpen: (open: boolean) => void
  setLastVisitedPath: (path: string) => void

  // Derived
  getMemberships: () => WorkspaceMembership[]
  getActiveOrg: () => Organization | null
  hasMultipleWorkspaces: () => boolean
  canAccess: (workspaceType: WorkspaceType) => boolean
}

function buildContext(
  membership: WorkspaceMembership,
  environment: Environment = "sandbox",
  clientId?: string,
  clientName?: string,
  clientGstin?: string
): WorkspaceContext {
  return {
    workspaceType: membership.workspaceType,
    membership,
    organization: MOCK_ORGANIZATIONS[membership.organizationId] ?? {
      id: membership.organizationId,
      name: membership.organizationName,
      plan: membership.plan,
      type: membership.workspaceType,
      createdAt: membership.joinedAt,
      billingOwnerId: "usr_001",
      gstinCount: 0,
      gstinLimit: 1,
      irnUsed: 0,
      irnLimit: 100,
      seatCount: 1,
      seatLimit: 1,
    },
    environment,
    activeClientId: clientId,
    activeClientName: clientName,
    activeClientGstin: clientGstin,
  }
}

export const useWorkspaceStore = create<WorkspaceStore>()(
  persist(
    (set, get) => ({
      isAuthenticated: false,
      user: null,
      activeWorkspace: null,
      sidebarOpen: true,

      login: (user, targetWorkspace) => {
        const memberships = user.workspaceMemberships.filter((m) => m.isActive)
        let membership: WorkspaceMembership | undefined

        if (targetWorkspace) {
          membership = memberships.find((m) => m.workspaceType === targetWorkspace)
        }

        if (!membership && user.lastVisited) {
          membership = memberships.find((m) => m.workspaceType === user.lastVisited?.workspace)
        }

        if (!membership && memberships.length > 0) {
          membership = memberships[0]
        }

        set({
          isAuthenticated: true,
          user,
          activeWorkspace: membership ? buildContext(membership) : null,
        })
      },

      logout: () =>
        set({ isAuthenticated: false, user: null, activeWorkspace: null }),

      switchWorkspace: (membership) => {
        const current = get().activeWorkspace
        set({
          activeWorkspace: buildContext(
            membership,
            current?.environment ?? "sandbox"
          ),
        })
      },

      setEnvironment: (env) => {
        const ws = get().activeWorkspace
        if (!ws) return
        set({ activeWorkspace: { ...ws, environment: env } })
      },

      setActiveClient: (clientId, clientName, clientGstin) => {
        const ws = get().activeWorkspace
        if (!ws) return
        set({
          activeWorkspace: {
            ...ws,
            activeClientId: clientId,
            activeClientName: clientName,
            activeClientGstin: clientGstin,
          },
        })
      },

      clearActiveClient: () => {
        const ws = get().activeWorkspace
        if (!ws) return
        set({
          activeWorkspace: {
            ...ws,
            activeClientId: undefined,
            activeClientName: undefined,
            activeClientGstin: undefined,
          },
        })
      },

      toggleSidebar: () => set((s) => ({ sidebarOpen: !s.sidebarOpen })),
      setSidebarOpen: (open) => set({ sidebarOpen: open }),

      setLastVisitedPath: (path) => {
        const ws = get().activeWorkspace
        const user = get().user
        if (!ws || !user) return
        const updated = {
          ...user,
          lastVisited: { workspace: ws.workspaceType, path },
        }
        set({ user: updated })
      },

      getMemberships: () => get().user?.workspaceMemberships.filter((m) => m.isActive) ?? [],
      getActiveOrg: () => {
        const ws = get().activeWorkspace
        if (!ws) return null
        return MOCK_ORGANIZATIONS[ws.organization.id] ?? ws.organization
      },
      hasMultipleWorkspaces: () => (get().user?.workspaceMemberships.filter((m) => m.isActive).length ?? 0) > 1,
      canAccess: (wt) => get().user?.workspaceMemberships.some((m) => m.workspaceType === wt && m.isActive) ?? false,
    }),
    {
      name: "iapfsai-workspace",
      partialize: (s) => ({
        isAuthenticated: s.isAuthenticated,
        user: s.user,
        activeWorkspace: s.activeWorkspace,
        sidebarOpen: s.sidebarOpen,
      }),
    }
  )
)
