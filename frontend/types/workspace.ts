// Core workspace and auth types for IAPFSAI GST Cloud

export type WorkspaceType = "business" | "accountant" | "developer" | "admin" | "partner"
export type Environment = "sandbox" | "production"
export type PlanTier = "free" | "starter" | "growth" | "enterprise"

export type BusinessRole = "owner" | "admin" | "accountant" | "viewer"
export type AccountantRole = "principal" | "senior_associate" | "associate" | "viewer"
export type DeveloperRole = "owner" | "developer" | "viewer"
export type AdminRole = "super_admin" | "operations" | "support" | "finance"

export interface AuthUser {
  id: string
  name: string
  email: string
  mobile: string
  avatar?: string
  createdAt: string
  workspaceMemberships: WorkspaceMembership[]
  lastVisited?: { workspace: WorkspaceType; path: string }
}

export interface WorkspaceMembership {
  id: string
  workspaceType: WorkspaceType
  organizationId: string
  organizationName: string
  role: string
  plan: PlanTier
  isActive: boolean
  joinedAt: string
  lastVisitedPath?: string
}

export interface Organization {
  id: string
  name: string
  legalName?: string
  tradeName?: string
  gstin?: string
  state?: string
  plan: PlanTier
  type: WorkspaceType
  logoUrl?: string
  createdAt: string
  billingOwnerId: string
  // Subscription metrics
  gstinCount: number
  gstinLimit: number
  irnUsed: number
  irnLimit: number
  seatCount: number
  seatLimit: number
}

// Active workspace context — changes when user switches workspace
export interface WorkspaceContext {
  workspaceType: WorkspaceType
  membership: WorkspaceMembership
  organization: Organization
  environment: Environment
  // Accountant-specific: active client context
  activeClientId?: string
  activeClientName?: string
  activeClientGstin?: string
}

export interface AccountantClient {
  id: string
  organizationId: string   // which accountant org manages this
  clientName: string
  clientGstin: string
  clientEmail: string
  clientMobile?: string
  clientState: string
  delegationStatus: "active" | "pending" | "revoked"
  gstinCount: number
  invoicesThisMonth: number
  lastActivity?: string
  addedAt: string
}
