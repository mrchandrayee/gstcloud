"use client"

import { useEffect } from "react"
import { apiRequest, type ApiMeResponse } from "@/lib/api"
import { useWorkspaceStore } from "@/lib/workspace-store"

export function SessionBootstrap() {
  const hydrateFromServer = useWorkspaceStore((state) => state.hydrateFromServer)

  useEffect(() => {
    let active = true
    apiRequest<ApiMeResponse>("/api/me")
      .then((payload) => { if (active) hydrateFromServer(payload) })
      .catch(() => { if (active) hydrateFromServer(null) })
    return () => { active = false }
  }, [hydrateFromServer])

  return null
}
