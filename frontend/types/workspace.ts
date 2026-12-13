// Core workspace and authentication types for IAPFSAI GST Cloud.
export type WorkspaceType = "business" | "accountant" | "developer" | "admin"
export type PlanTier = "free" | "starter" | "growth" | "enterprise"

export interface AuthUser {
  id: string
  name: string
  email: string
  mobile: string
  createdAt: string
  workspaceMemberships: WorkspaceMembership[]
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
  plan: PlanTier
  type: WorkspaceType
  createdAt: string
}

export interface WorkspaceContext {
  workspaceType: WorkspaceType
  membership: WorkspaceMembership
  organization: Organization
}
