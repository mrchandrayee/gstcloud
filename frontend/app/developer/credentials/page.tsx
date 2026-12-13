"use client"

import { useCallback, useEffect, useState } from "react"
import { DeveloperLayout } from "@/components/layout/developer/layout"
import { PageHeader } from "@/components/business/page-header"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Select } from "@/components/ui/select"
import { Alert } from "@/components/feedback/alert"
import { apiRequest } from "@/lib/api"
import { useWorkspaceStore } from "@/lib/workspace-store"
import { Copy, KeyRound, Plus, RefreshCw, ShieldCheck, Trash2 } from "lucide-react"

type Credential={id:string;name:string;key_prefix:string;environment:string;scopes_json:string;status:string;created_at:string;last_used_at:string|null}
type Created={id:string;name:string;keyPrefix:string;environment:string;scopes:string[];status:string;createdAt:string}

export default function DeveloperCredentialsPage(){
 const organizationId=useWorkspaceStore((state)=>state.activeWorkspace?.membership.organizationId)
 const [rows,setRows]=useState<Credential[]>([])
 const [name,setName]=useState("")
 const [environment,setEnvironment]=useState("sandbox")
 const [scopes,setScopes]=useState<string[]>(["gstins:read"])
 const [secret,setSecret]=useState("")
 const [created,setCreated]=useState<Created|null>(null)
 const [loading,setLoading]=useState(true)
 const [creating,setCreating]=useState(false)
 const [revoking,setRevoking]=useState<string|null>(null)
 const [error,setError]=useState("")
 const load=useCallback(async()=>{
  if(!organizationId)return
  setLoading(true);setError("")
  try{const result=await apiRequest<{success:true;credentials:Credential[]}>(`/api/developer/credentials?organizationId=${encodeURIComponent(organizationId)}`);setRows(result.credentials)}
  catch(err){setError(err instanceof Error?err.message:"Unable to load API credentials.")}
  finally{setLoading(false)}
 },[organizationId])
 useEffect(()=>{void load()},[load])
 const toggleScope=(scope:string)=>setScopes((current)=>current.includes(scope)?current.filter((value)=>value!==scope):[...current,scope])
 const create=async(event:React.FormEvent)=>{
  event.preventDefault()
  if(!organizationId)return
  setCreating(true);setError("");setSecret("");setCreated(null)
  try{
   const result=await apiRequest<{success:true;credential:Created;secret:string}>("/api/developer/credentials",{method:"POST",body:{organizationId,name,environment,scopes}})
   setCreated(result.credential);setSecret(result.secret);setName("");await load()
  }catch(err){setError(err instanceof Error?err.message:"Unable to create API key.")}
  finally{setCreating(false)}
 }
 const revoke=async(id:string)=>{
  if(!window.confirm("Revoke this API key? Existing requests using it will stop authenticating."))return
  setRevoking(id);setError("")
  try{await apiRequest(`/api/developer/credentials/${id}`,{method:"DELETE"});await load()}
  catch(err){setError(err instanceof Error?err.message:"Unable to revoke API key.")}
  finally{setRevoking(null)}
 }
 return(
  <DeveloperLayout breadcrumbs={[{label:"Dashboard",href:"/developer/dashboard"},{label:"API Credentials"}]}>
   <PageHeader title="API credentials" subtitle="Create scoped keys for the read-only v1 GST data endpoints."/>
   {error&&<Alert variant="error" className="mb-4">{error}</Alert>}
   {secret&&created&&<Alert variant="success" title="API key created — copy it now"><p className="mb-2">This secret is shown once. It is stored as a one-way hash and cannot be retrieved again.</p><code className="block break-all rounded bg-white p-3 text-xs">{secret}</code><Button size="sm" variant="outline" className="mt-3" onClick={()=>void navigator.clipboard.writeText(secret)}><Copy className="mr-2 h-4 w-4"/>Copy secret</Button></Alert>}
   <div className="my-5 grid gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)]">
    <form onSubmit={create} className="rounded-xl border border-gray-200 bg-white p-5">
     <div className="mb-4 flex items-center gap-2"><KeyRound className="h-5 w-5 text-blue-600"/><h2 className="font-semibold">Create API key</h2></div>
     <div className="space-y-4">
      <Input label="Key name" required value={name} onChange={(e)=>setName(e.target.value)} placeholder="ERP production integration"/>
      <Select label="Environment" value={environment} onChange={(e)=>setEnvironment(e.target.value)} options={[{value:"sandbox",label:"Sandbox"},{value:"production",label:"Production"}]}/>
      <div><p className="mb-2 text-sm font-medium">Permissions</p>{[{id:"gstins:read",label:"Read GSTIN registrations"},{id:"invoices:read",label:"Read invoices"}].map(scope=><label key={scope.id} className="mb-2 flex items-center gap-2 text-sm"><input type="checkbox" checked={scopes.includes(scope.id)} onChange={()=>toggleScope(scope.id)}/>{scope.label}</label>)}</div>
      <Button type="submit" loading={creating} disabled={!name.trim()||scopes.length===0}><Plus className="mr-2 h-4 w-4"/>Generate key</Button>
     </div>
    </form>
    <section className="rounded-xl border border-gray-200 bg-white p-5">
     <div className="mb-4 flex items-center justify-between"><h2 className="font-semibold">Issued keys</h2><Button size="sm" variant="outline" onClick={()=>void load()} disabled={loading}><RefreshCw className="mr-2 h-4 w-4"/>Refresh</Button></div>
     {loading?<p className="text-sm text-gray-500">Loading keys…</p>:rows.length===0?<p className="text-sm text-gray-500">No API keys created yet.</p>:<div className="space-y-3">{rows.map(row=><div key={row.id} className="rounded-lg border border-gray-100 p-3"><div className="flex items-start justify-between gap-3"><div><p className="font-medium">{row.name}</p><code className="text-xs text-gray-500">{row.key_prefix}…</code><p className="mt-1 text-xs text-gray-500">{row.environment} · {row.status} · Created {row.created_at.slice(0,10)}</p><p className="mt-1 text-xs text-gray-500">Scopes: {JSON.parse(row.scopes_json).join(", ")}</p><p className="text-xs text-gray-500">Last used: {row.last_used_at||"Never"}</p></div><Button size="xs" variant="ghost" disabled={row.status!=="ACTIVE"||revoking===row.id} onClick={()=>void revoke(row.id)}><Trash2 className="mr-1 h-3.5 w-3.5"/>Revoke</Button></div></div>)}</div>}
    </section>
   </div>
   <Alert variant="info"><ShieldCheck className="mr-1 inline h-4 w-4"/>Only <code>GET /v1/gstins</code> and <code>GET /v1/invoices</code> are implemented in this first API release. Keys never grant government portal access or GST filing permissions.</Alert>
  </DeveloperLayout>
 )
}
