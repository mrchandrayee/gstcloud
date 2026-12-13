"use client"

import { useCallback,useEffect,useState } from "react"
import { BusinessLayout } from "@/components/layout/business/layout"
import { PageHeader } from "@/components/business/page-header"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Select } from "@/components/ui/select"
import { Alert } from "@/components/feedback/alert"
import { apiRequest } from "@/lib/api"
import { useWorkspaceStore } from "@/lib/workspace-store"
import { RefreshCw,Send,UserRound,UserX } from "lucide-react"

type Member={membership_id:string;role:string;status:string;created_at:string;user_id:string;full_name:string;email:string;mobile:string}
type Invitation={id:string;email:string;role:string;status:string;expires_at:string;created_at:string}
export default function BusinessTeamPage(){
 const organizationId=useWorkspaceStore((state)=>state.activeWorkspace?.membership.organizationId)
 const [members,setMembers]=useState<Member[]>([]),[invitations,setInvitations]=useState<Invitation[]>([])
 const [email,setEmail]=useState(""),[role,setRole]=useState("accountant")
 const [loading,setLoading]=useState(true),[sending,setSending]=useState(false),[revoking,setRevoking]=useState<string|null>(null),[error,setError]=useState(""),[notice,setNotice]=useState("")
 const load=useCallback(async()=>{if(!organizationId)return;setLoading(true);setError("");try{const result=await apiRequest<{success:true;members:Member[];invitations:Invitation[]}>(`/api/organizations/${organizationId}/members`);setMembers(result.members);setInvitations(result.invitations)}catch(err){setError(err instanceof Error?err.message:"Unable to load team members.")}finally{setLoading(false)}},[organizationId])
 useEffect(()=>{void load()},[load])
 const invite=async(event:React.FormEvent)=>{event.preventDefault();if(!organizationId)return;setSending(true);setError("");setNotice("");try{const result=await apiRequest<{success:true;message:string}>(`/api/organizations/${organizationId}/invitations`,{method:"POST",body:{email,role}});setNotice(result.message);setEmail("");await load()}catch(err){setError(err instanceof Error?err.message:"Unable to create invitation.")}finally{setSending(false)}}
 const resend=async(invitationId:string)=>{
  if(!organizationId)return
  setResending(invitationId);setError("");setNotice("")
  try{const result=await apiRequest<{success:true;message:string}>(`/api/organizations/${organizationId}/invitations/${invitationId}/resend`,{method:"POST"});setNotice(result.message);await load()}
  catch(err){setError(err instanceof Error?err.message:"Unable to resend workspace invitation.")}
  finally{setResending(null)}
 }
 const revoke=async(id:string)=>{if(!organizationId||!window.confirm("Revoke this member's organization access?"))return;setRevoking(id);setError("");try{await apiRequest(`/api/organizations/${organizationId}/members/${id}`,{method:"DELETE"});await load()}catch(err){setError(err instanceof Error?err.message:"Unable to revoke membership.")}finally{setRevoking(null)}}
 return <BusinessLayout breadcrumbs={[{label:"Dashboard",href:"/business/dashboard"},{label:"Company profile",href:"/business/settings/company"},{label:"Team"}]}><PageHeader title="Team access" subtitle="Invite people into this organization with role-based workspace access."/>
 {error&&<Alert variant="error" className="mb-4">{error}</Alert>}{notice&&<Alert variant="info" className="mb-4">{notice}</Alert>}
 <form onSubmit={invite} className="mb-5 grid gap-3 rounded-xl border bg-white p-5 sm:grid-cols-[1fr_220px_auto]"><Input label="Invite email" type="email" required value={email} onChange={(e)=>setEmail(e.target.value)} placeholder="person@company.com"/><Select label="Workspace role" value={role} onChange={(e)=>setRole(e.target.value)} options={[{value:"admin",label:"Administrator"},{value:"accountant",label:"Accountant"},{value:"viewer",label:"Viewer"}]}/><Button type="submit" className="self-end" loading={sending}><Send className="mr-2 h-4 w-4"/>Send invitation</Button></form>
 <section className="overflow-hidden rounded-xl border bg-white"><div className="flex items-center justify-between border-b p-4"><h2 className="font-semibold">Members</h2><Button size="sm" variant="outline" onClick={()=>void load()} disabled={loading}><RefreshCw className="mr-2 h-4 w-4"/>Refresh</Button></div>{loading?<p className="p-8 text-sm text-gray-500">Loading members…</p>:<div className="divide-y">{members.map(member=><div key={member.membership_id} className="flex items-center justify-between gap-3 p-4"><div className="flex items-center gap-3"><UserRound className="h-8 w-8 rounded-full bg-slate-100 p-1.5 text-slate-500"/><div><p className="font-medium">{member.full_name}</p><p className="text-xs text-gray-500">{member.email} · {member.role} · {member.status}</p></div></div><Button size="xs" variant="ghost" disabled={member.role==="owner"||member.user_id===useWorkspaceStore.getState().user?.id||revoking===member.membership_id} onClick={()=>void revoke(member.membership_id)}><UserX className="mr-1 h-3.5 w-3.5"/>Revoke</Button></div>)}</div>}</section>
 <section className="mt-5 overflow-hidden rounded-xl border bg-white"><div className="border-b p-4 font-semibold">Pending invitations</div>{invitations.length===0?<p className="p-5 text-sm text-gray-500">No pending invitations.</p>:<div className="divide-y">{invitations.map(invite=><div key={invite.id} className="flex items-center justify-between p-4 text-sm"><div><p className="font-medium">{invite.email}</p><p className="text-xs text-gray-500">{invite.role} · Expires {new Date(invite.expires_at).toLocaleDateString()}</p></div><div className="flex items-center gap-2"><span className="rounded-full bg-amber-100 px-2 py-1 text-xs text-amber-800">INVITED</span><Button size="xs" variant="outline" disabled={resending===invite.id} onClick={()=>void resend(invite.id)}>Resend</Button></div></div>)}</div>}</section>
 <p className="mt-3 text-xs text-gray-500">Invitation email delivery requires the configured transactional email provider. Membership is created only after the invited person signs in with the invited email and accepts.</p>
 </BusinessLayout>
}
