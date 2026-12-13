import { Hono } from 'hono';
import type { MiddlewareHandler } from 'hono';
import { getCookie, setCookie, deleteCookie } from 'hono/cookie';
import { createOpaqueToken, hashPassword, verifyPassword, sha256, sendTransactionalEmail, safeEmailHtml } from './services/security';
import { cors } from 'hono/cors';
import { calculateTaxComponents, ewayBillThresholdAdvisory, isValidInvoiceNumber, isB2CLInvoice, isValidGstRate } from './services/gst-compliance';

export type Env = {
  DB: D1Database;
  ENVIRONMENT: string;
  APP_NAME: string;
  ALLOWED_ORIGINS?: string;
  RESEND_API_KEY?: string;
  EMAIL_FROM?: string;
  APP_BASE_URL?: string;
  ADMIN_BOOTSTRAP_TOKEN?: string;
};

type SessionUser = { userId: string; email: string; fullName: string; sessionId: string };
type AppEnv = { Bindings: Env; Variables: { auth: SessionUser } };
const app = new Hono<AppEnv>();

// CORS is restricted to explicitly configured origins. Never reflect arbitrary origins
// when credentials are enabled.
app.use('*', cors({
  origin: (origin, c) => {
    if (!origin) return '';
    const configured = c.env.ALLOWED_ORIGINS ||
      'https://gst.iapfsai.com,http://localhost:3000,http://127.0.0.1:3000';
    const allowedOrigins = new Set(
      configured.split(',').map((value: string) => value.trim()).filter(Boolean)
    );
    try {
      const normalizedOrigin = new URL(origin).origin;
      return allowedOrigins.has(normalizedOrigin) ? normalizedOrigin : '';
    } catch {
      return '';
    }
  },
  allowMethods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowHeaders: ['Content-Type', 'Authorization', 'X-Requested-With', 'Accept', 'X-API-Key'],
  exposeHeaders: ['Content-Length', 'X-Kuma-Revision'],
  maxAge: 86400,
  credentials: true,
}));

// Health Check
app.get('/api/health', async (c) => {
  try {
    await c.env.DB.prepare('SELECT 1 AS ok').first();
    const tables=await c.env.DB.prepare("SELECT name FROM sqlite_master WHERE type='table' AND name IN ('users','organizations','memberships','invoices','gst_registrations')").all<{name:string}>();
    const required=['users','organizations','memberships','invoices','gst_registrations'];
    const available=new Set((tables.results||[]).map((row)=>row.name));
    const schemaReady=required.every((name)=>available.has(name));
    if(!schemaReady)return c.json({status:'degraded',database:'connected',schema:'not_migrated',missingTables:required.filter((name)=>!available.has(name)),engine:'Hono on Cloudflare Edge',app:c.env.APP_NAME||'IAPFSAI GST Core',environment:c.env.ENVIRONMENT||'production',timestamp:new Date().toISOString()},503);
    return c.json({status:'healthy',database:'connected',schema:'ready',engine:'Hono on Cloudflare Edge',app:c.env.APP_NAME||'IAPFSAI GST Core',environment:c.env.ENVIRONMENT||'production',timestamp:new Date().toISOString()});
  } catch {
    return c.json({status:'degraded',database:'unavailable',schema:'unknown',engine:'Hono on Cloudflare Edge',app:c.env.APP_NAME||'IAPFSAI GST Core',environment:c.env.ENVIRONMENT||'production',timestamp:new Date().toISOString()},503);
  }
});

// -----------------------------------------------------------------------------
// Real identity, tenant isolation and core business APIs.
// All private records are scoped to the authenticated user's active memberships.
// -----------------------------------------------------------------------------
const nowIso = () => new Date().toISOString();
const newId = (prefix: string) => \`\${prefix}_\${crypto.randomUUID()}\`;
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const gstinPattern = /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z][1-9A-Z]Z[0-9A-Z]$/;
const gstStateCodes = new Set(['01','02','03','04','05','06','07','08','09','10','11','12','13','14','15','16','17','18','19','20','21','22','23','24','26','27','29','30','31','32','33','34','35','36','37','38']);

const isValidInvoiceDate = (value: string) => { if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false; const parsed = new Date(value + 'T00:00:00.000Z'); return !Number.isNaN(parsed.getTime()) && parsed.toISOString().slice(0,10) === value && value <= nowIso().slice(0,10); };

async function writeAudit(
  db: D1Database,
  input: { organizationId?: string | null; userId?: string | null; action: string; entityType: string; entityId?: string | null; metadata?: unknown; ip?: string | null; userAgent?: string | null }
) {
  await db.prepare(
    'INSERT INTO audit_logs (id, organization_id, user_id, action, entity_type, entity_id, metadata, ip_address, user_agent, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)'
  ).bind(newId('aud'), input.organizationId ?? null, input.userId ?? null, input.action, input.entityType, input.entityId ?? null, input.metadata ? JSON.stringify(input.metadata) : null, input.ip ?? null, input.userAgent ?? null, nowIso()).run();
}

async function loadSession(c: Parameters<MiddlewareHandler<AppEnv>>[0]): Promise<SessionUser | null> {
  const cookieToken = getCookie(c, 'iapfsai_session');
  const authHeader = c.req.header('Authorization');
  const bearer = authHeader?.startsWith('Bearer ') ? authHeader.slice(7).trim() : undefined;
  const token = cookieToken || bearer;
  if (!token) return null;
  const tokenHash = await sha256(token);
  const row = await c.env.DB.prepare(
    "SELECT s.id AS session_id, u.id AS user_id, u.email, u.full_name FROM sessions s JOIN users u ON u.id = s.user_id WHERE s.token_hash = ? AND s.expires_at > ? AND u.status = 'ACTIVE' AND u.email_verified_at IS NOT NULL LIMIT 1"
  ).bind(tokenHash, nowIso()).first<{ session_id: string; user_id: string; email: string; full_name: string }>();
  if (!row) return null;
  return { sessionId: row.session_id, userId: row.user_id, email: row.email, fullName: row.full_name };
}

const requireAuth: MiddlewareHandler<AppEnv> = async (c, next) => {
  const auth = await loadSession(c);
  if (!auth) return c.json({ success: false, code: 'UNAUTHENTICATED', error: 'Please sign in to continue.' }, 401);
  c.set('auth', auth);
  await next();
};

async function sendAuthLink(c: Parameters<MiddlewareHandler<AppEnv>>[0], email: string, token: string, purpose: 'VERIFY_EMAIL' | 'RESET_PASSWORD') {
  const baseUrl = (c.env.APP_BASE_URL || 'https://gst.iapfsai.com').replace(/\/$/, '');
  const path = purpose === 'VERIFY_EMAIL' ? '/auth/verify-email' : '/reset-password';
  const url = \`\${baseUrl}\${path}?token=\${encodeURIComponent(token)}\`;
  const title = purpose === 'VERIFY_EMAIL' ? 'Verify your IAPFSAI GST Cloud email' : 'Reset your IAPFSAI GST Cloud password';
  const message = purpose === 'VERIFY_EMAIL' ? 'Confirm your email address to activate your account.' : 'Use this secure, single-use link to reset your password.';
  return sendTransactionalEmail(c.env, email, title, safeEmailHtml(title, message, url));
}

app.post('/api/auth/register', async (c) => {
  try {
    const body = await c.req.json<{
      fullName: string; email: string; mobile: string; password: string;
      workspaceType: 'business' | 'accountant' | 'developer';
      organizationName: string; stateCode: string; gstin?: string; termsAccepted: boolean; privacyAccepted: boolean;
    }>();
    const fullName = String(body.fullName || '').trim();
    const email = String(body.email || '').trim().toLowerCase();
    const mobile = String(body.mobile || '').replace(/\D/g, '');
    const organizationName = String(body.organizationName || '').trim();
    const workspaceType = body.workspaceType;
    const stateCode = String(body.stateCode || '');
    const gstin = String(body.gstin || '').trim().toUpperCase();
    if (fullName.length < 2 || fullName.length > 100) return c.json({ success: false, error: 'Enter a valid full name.' }, 400);
    if (!emailPattern.test(email) || email.length > 254) return c.json({ success: false, error: 'Enter a valid email address.' }, 400);
    if (mobile.length < 10 || mobile.length > 15) return c.json({ success: false, error: 'Enter a valid mobile number.' }, 400);
    if (typeof body.password !== 'string' || body.password.length < 12 || body.password.length > 128) return c.json({ success: false, error: 'Password must contain at least 12 characters.' }, 400);
    if (!['business', 'accountant', 'developer'].includes(workspaceType)) return c.json({ success: false, error: 'Choose a valid workspace type.' }, 400);
    if (organizationName.length < 2 || organizationName.length > 150) return c.json({ success: false, error: 'Enter a valid organization name.' }, 400);
    if (!gstStateCodes.has(stateCode)) return c.json({ success: false, error: 'Choose a valid GST state code.' }, 400);
    if (body.termsAccepted !== true || body.privacyAccepted !== true) return c.json({ success: false, error: 'You must accept the Terms of Service and Privacy Policy.' }, 400);
    if (gstin && (!gstinPattern.test(gstin) || gstin.slice(0, 2) !== stateCode)) return c.json({ success: false, error: 'GSTIN format or state code is invalid.' }, 400);
    const existing = await c.env.DB.prepare('SELECT id FROM users WHERE email = ? COLLATE NOCASE').bind(email).first<{ id: string }>();
    if (existing) return c.json({ success: false, error: 'An account with this email already exists.' }, 409);

    const userId = newId('usr');
    const orgId = newId('org');
    const membershipId = newId('mem');
    const timestamp = nowIso();
    const passwordHash = await hashPassword(body.password);
    const role = workspaceType === 'accountant' ? 'principal' : 'owner';
    const statements = [
      c.env.DB.prepare('INSERT INTO users (id,email,full_name,mobile,password_hash,status,created_at,updated_at,terms_accepted_at,privacy_accepted_at,terms_version,privacy_version) VALUES (?,?,?,?,?,?,?,?,?,?,?,?)').bind(userId,email,fullName,mobile,passwordHash,'ACTIVE',timestamp,timestamp,timestamp,timestamp,'v1.0','v1.0'),
      c.env.DB.prepare('INSERT INTO organizations (id,name,legal_name,workspace_type,state_code,plan,status,created_at,updated_at) VALUES (?,?,?,?,?,?,?,?,?)').bind(orgId,organizationName,organizationName,workspaceType,stateCode,'free','ACTIVE',timestamp,timestamp),
      c.env.DB.prepare('INSERT INTO memberships (id,user_id,organization_id,workspace_type,role,status,created_at) VALUES (?,?,?,?,?,?,?)').bind(membershipId,userId,orgId,workspaceType,role,'ACTIVE',timestamp),
    ];
    if (gstin) statements.push(c.env.DB.prepare('INSERT INTO gst_registrations (id,organization_id,gstin,legal_name,state_code,status,created_at,updated_at) VALUES (?,?,?,?,?,?,?,?)').bind(newId('gst'),orgId,gstin,organizationName,stateCode,'UNVERIFIED',timestamp,timestamp));
    await c.env.DB.batch(statements);

    const rawToken = createOpaqueToken();
    await c.env.DB.prepare("INSERT INTO auth_tokens (id,user_id,token_hash,purpose,expires_at,created_at) VALUES (?,?,?,?,?,?)")
      .bind(newId('tok'),userId,await sha256(rawToken),'VERIFY_EMAIL',new Date(Date.now()+24*60*60*1000).toISOString(),timestamp).run();
    const delivery = await sendAuthLink(c,email,rawToken,'VERIFY_EMAIL');
    await writeAudit(c.env.DB,{organizationId:orgId,userId,action:'ACCOUNT_REGISTERED',entityType:'user',entityId:userId,ip:c.req.header('CF-Connecting-IP') || null,userAgent:c.req.header('User-Agent') || null});
    return c.json({
      success: true,
      accountCreated: true,
      emailVerificationRequired: true,
      emailDelivery: delivery.sent ? 'sent' : delivery.reason === 'NOT_CONFIGURED' ? 'not_configured' : 'failed',
      message: delivery.sent
        ? 'Account created. Check your email to verify the address before signing in.'
        : 'Account created but verification email could not be delivered. Configure the transactional email provider and request a new verification email.',
    }, 201);
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unable to create account.';
    return c.json({ success: false, error: message }, 500);
  }
});

app.post('/api/auth/login', async (c) => {
  try {
    const body = await c.req.json<{ email: string; password: string }>();
    const email = String(body.email || '').trim().toLowerCase();
    if (!emailPattern.test(email) || typeof body.password !== 'string' || !body.password) return c.json({ success: false, error: 'Enter a valid email and password.' }, 400);
    const ip=c.req.header('CF-Connecting-IP') || 'unknown';
    const timestamp=nowIso();
    const attempt=await c.env.DB.prepare('SELECT attempts,window_started_at,locked_until FROM auth_login_attempts WHERE email=? COLLATE NOCASE AND ip_address=?').bind(email,ip).first<{attempts:number;window_started_at:string;locked_until:string|null}>();
    if(attempt?.locked_until && attempt.locked_until>timestamp)return c.json({success:false,code:'LOGIN_RATE_LIMITED',error:'Too many unsuccessful attempts. Try again after the temporary lock expires.'},429);
    const windowExpired=!attempt || new Date(attempt.window_started_at).getTime()<Date.now()-15*60*1000;
    const user = await c.env.DB.prepare("SELECT id,email,full_name,password_hash,email_verified_at,status FROM users WHERE email = ? COLLATE NOCASE LIMIT 1")
      .bind(email).first<{id:string;email:string;full_name:string;password_hash:string;email_verified_at:string|null;status:string}>();
    if (!user || user.status !== 'ACTIVE' || !(await verifyPassword(body.password,user.password_hash))) {
      const nextAttempts=windowExpired?1:(attempt?.attempts||0)+1;
      const lockedUntil=nextAttempts>=5?new Date(Date.now()+15*60*1000).toISOString():null;
      await c.env.DB.prepare('INSERT INTO auth_login_attempts (email,ip_address,attempts,window_started_at,locked_until,updated_at) VALUES (?,?,?,?,?,?) ON CONFLICT(email,ip_address) DO UPDATE SET attempts=excluded.attempts,window_started_at=excluded.window_started_at,locked_until=excluded.locked_until,updated_at=excluded.updated_at')
        .bind(email,ip,nextAttempts,windowExpired?timestamp:attempt!.window_started_at,lockedUntil,timestamp).run();
      return c.json({ success: false, error: 'Email or password is incorrect.' }, 401);
    }
    await c.env.DB.prepare('DELETE FROM auth_login_attempts WHERE email=? COLLATE NOCASE AND ip_address=?').bind(email,ip).run();
    if (!user.email_verified_at) return c.json({ success: false, code: 'EMAIL_NOT_VERIFIED', error: 'Verify your email address before signing in.' }, 403);
    const rawToken = createOpaqueToken();
    const timestamp = nowIso();
    const sessionId = newId('ses');
    const expiresAt = new Date(Date.now()+30*24*60*60*1000).toISOString();
    await c.env.DB.prepare('INSERT INTO sessions (id,user_id,token_hash,expires_at,created_at,last_seen_at) VALUES (?,?,?,?,?,?)')
      .bind(sessionId,user.id,await sha256(rawToken),expiresAt,timestamp,timestamp).run();
    setCookie(c,'iapfsai_session',rawToken,{httpOnly:true,secure:new URL(c.req.url).protocol==='https:',sameSite:'Lax',path:'/',maxAge:30*24*60*60});
    await writeAudit(c.env.DB,{userId:user.id,action:'LOGIN',entityType:'session',entityId:sessionId,ip:c.req.header('CF-Connecting-IP') || null,userAgent:c.req.header('User-Agent') || null});
    return c.json({success:true,user:{id:user.id,email:user.email,name:user.full_name}});
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unable to sign in.';
    return c.json({success:false,error:message},500);
  }
});

app.post('/api/auth/logout', async (c) => {
  const token = getCookie(c,'iapfsai_session') || (c.req.header('Authorization')?.startsWith('Bearer ') ? c.req.header('Authorization')!.slice(7).trim() : '');
  if (token) await c.env.DB.prepare('DELETE FROM sessions WHERE token_hash = ?').bind(await sha256(token)).run();
  deleteCookie(c,'iapfsai_session',{path:'/'});
  return c.json({success:true});
});

app.post('/api/auth/verify-email', async (c) => {
  try {
    const body = await c.req.json<{token:string}>();
    if (!body.token) return c.json({success:false,error:'Verification token is required.'},400);
    const tokenHash = await sha256(body.token);
    const row = await c.env.DB.prepare("SELECT id,user_id FROM auth_tokens WHERE token_hash=? AND purpose='VERIFY_EMAIL' AND used_at IS NULL AND expires_at>? LIMIT 1")
      .bind(tokenHash,nowIso()).first<{id:string;user_id:string}>();
    if (!row) return c.json({success:false,error:'This verification link is invalid or expired. Request a new one.'},400);
    const timestamp = nowIso();
    await c.env.DB.batch([
      c.env.DB.prepare('UPDATE users SET email_verified_at=?,updated_at=? WHERE id=?').bind(timestamp,timestamp,row.user_id),
      c.env.DB.prepare('UPDATE auth_tokens SET used_at=? WHERE id=?').bind(timestamp,row.id),
    ]);
    await writeAudit(c.env.DB,{userId:row.user_id,action:'EMAIL_VERIFIED',entityType:'user',entityId:row.user_id});
    return c.json({success:true,message:'Email verified. You can now sign in.'});
  } catch {
    return c.json({success:false,error:'Unable to verify email.'},500);
  }
});

app.post('/api/auth/resend-verification', async (c) => {
  try {
    const body = await c.req.json<{email:string}>();
    const email = String(body.email || '').trim().toLowerCase();
    if (emailPattern.test(email)) {
      const user = await c.env.DB.prepare('SELECT id,email,email_verified_at FROM users WHERE email=? COLLATE NOCASE LIMIT 1').bind(email).first<{id:string;email:string;email_verified_at:string|null}>();
      if (user && !user.email_verified_at) {
        const token = createOpaqueToken();
        const timestamp = nowIso();
        await c.env.DB.prepare("INSERT INTO auth_tokens (id,user_id,token_hash,purpose,expires_at,created_at) VALUES (?,?,?,?,?,?)")
          .bind(newId('tok'),user.id,await sha256(token),'VERIFY_EMAIL',new Date(Date.now()+24*60*60*1000).toISOString(),timestamp).run();
        await sendAuthLink(c,email,token,'VERIFY_EMAIL');
      }
    }
    return c.json({success:true,message:'If the account needs verification, a new email will be sent.'});
  } catch {
    return c.json({success:true,message:'If the account needs verification, a new email will be sent.'});
  }
});

app.post('/api/auth/forgot-password', async (c) => {
  try {
    const body = await c.req.json<{email:string}>();
    const email = String(body.email || '').trim().toLowerCase();
    if (emailPattern.test(email)) {
      const user = await c.env.DB.prepare("SELECT id,email FROM users WHERE email=? COLLATE NOCASE AND status='ACTIVE' LIMIT 1").bind(email).first<{id:string;email:string}>();
      if (user) {
        const token = createOpaqueToken();
        const timestamp = nowIso();
        await c.env.DB.prepare("INSERT INTO auth_tokens (id,user_id,token_hash,purpose,expires_at,created_at) VALUES (?,?,?,?,?,?)")
          .bind(newId('tok'),user.id,await sha256(token),'RESET_PASSWORD',new Date(Date.now()+60*60*1000).toISOString(),timestamp).run();
        await sendAuthLink(c,email,token,'RESET_PASSWORD');
      }
    }
    return c.json({success:true,message:'If an active account exists for this email, password reset instructions will be sent.'});
  } catch {
    return c.json({success:true,message:'If an active account exists for this email, password reset instructions will be sent.'});
  }
});

app.post('/api/auth/reset-password', async (c) => {
  try {
    const body = await c.req.json<{token:string;password:string}>();
    if (!body.token || typeof body.password !== 'string' || body.password.length < 12 || body.password.length > 128) {
      return c.json({success:false,error:'A valid token and a password of at least 12 characters are required.'},400);
    }
    const row = await c.env.DB.prepare("SELECT id,user_id FROM auth_tokens WHERE token_hash=? AND purpose='RESET_PASSWORD' AND used_at IS NULL AND expires_at>? LIMIT 1")
      .bind(await sha256(body.token),nowIso()).first<{id:string;user_id:string}>();
    if (!row) return c.json({success:false,error:'This reset link is invalid or expired.'},400);
    const timestamp = nowIso();
    const passwordHash = await hashPassword(body.password);
    await c.env.DB.batch([
      c.env.DB.prepare('UPDATE users SET password_hash=?,updated_at=? WHERE id=?').bind(passwordHash,timestamp,row.user_id),
      c.env.DB.prepare('UPDATE auth_tokens SET used_at=? WHERE user_id=? AND purpose=\'RESET_PASSWORD\' AND used_at IS NULL').bind(timestamp,row.user_id),
      c.env.DB.prepare('DELETE FROM sessions WHERE user_id=?').bind(row.user_id),
    ]);
    return c.json({success:true,message:'Password reset. Sign in using your new password.'});
  } catch {
    return c.json({success:false,error:'Unable to reset password.'},500);
  }
});

app.use('/api/me', requireAuth);
app.use('/api/organizations', requireAuth);
app.use('/api/organizations/*', requireAuth);
app.use('/api/gstins', requireAuth);
app.use('/api/gstins/*', requireAuth);
app.use('/api/invoices', requireAuth);
app.use('/api/invoices/*', requireAuth);

app.get('/api/me', async (c) => {
  const auth = c.get('auth');
  const result = await c.env.DB.prepare(
    "SELECT m.id AS membership_id,m.workspace_type,m.role,m.organization_id,o.name AS organization_name,o.legal_name,o.state_code,o.plan,o.status AS organization_status,m.created_at FROM memberships m JOIN organizations o ON o.id=m.organization_id WHERE m.user_id=? AND m.status='ACTIVE' AND o.status='ACTIVE' ORDER BY m.created_at"
  ).bind(auth.userId).all<Record<string, unknown>>();
  const user = await c.env.DB.prepare('SELECT id,email,full_name,mobile,email_verified_at,created_at FROM users WHERE id=?').bind(auth.userId).first<Record<string, unknown>>();
  return c.json({success:true,user,memberships:result.results || []});
});

app.get('/api/organizations', async (c) => {
  const auth = c.get('auth');
  const result = await c.env.DB.prepare(
    "SELECT o.id,o.name,o.legal_name,o.workspace_type,o.state_code,o.plan,o.status,m.role,m.id AS membership_id FROM organizations o JOIN memberships m ON m.organization_id=o.id JOIN organizations active_org ON active_org.id=m.organization_id AND active_org.status='ACTIVE' WHERE m.user_id=? AND m.status='ACTIVE' AND o.status='ACTIVE' ORDER BY o.created_at"
  ).bind(auth.userId).all();
  return c.json({success:true,organizations:result.results || []});
});



app.get('/api/organizations/:id/members', async (c) => {
  const auth=c.get('auth'),id=c.req.param('id');
  const access=await c.env.DB.prepare("SELECT id FROM memberships WHERE organization_id=? AND user_id=? AND status='ACTIVE' AND organization_id IN (SELECT id FROM organizations WHERE status='ACTIVE')").bind(id,auth.userId).first();
  if(!access)return c.json({success:false,error:'Organization access required.'},403);
  const rows=await c.env.DB.prepare("SELECT m.id AS membership_id,m.role,m.status,m.created_at,u.id AS user_id,u.full_name,u.email,u.mobile FROM memberships m JOIN users u ON u.id=m.user_id WHERE m.organization_id=? ORDER BY m.created_at").bind(id).all();
  const invitations=await c.env.DB.prepare("SELECT id,email,role,status,expires_at,created_at FROM organization_invitations WHERE organization_id=? AND status='INVITED' ORDER BY created_at DESC").bind(id).all();
  return c.json({success:true,members:rows.results||[],invitations:invitations.results||[]});
});

app.post('/api/organizations/:id/invitations', async (c) => {
  try {
    const auth=c.get('auth'),organizationId=c.req.param('id');
    const body=await c.req.json<{email:string;role:string}>();
    const email=String(body.email||'').trim().toLowerCase(),role=String(body.role||'');
    if(!emailPattern.test(email)||email.length>254)return c.json({success:false,error:'Enter a valid email address.'},400);
    const org=await c.env.DB.prepare("SELECT o.workspace_type,m.role AS inviter_role FROM organizations o JOIN memberships m ON m.organization_id=o.id JOIN organizations active_org ON active_org.id=m.organization_id AND active_org.status='ACTIVE' WHERE o.id=? AND m.user_id=? AND m.status='ACTIVE' AND o.status='ACTIVE' LIMIT 1").bind(organizationId,auth.userId).first<{workspace_type:string;inviter_role:string}>();
    if(!org)return c.json({success:false,error:'Organization access required.'},403);
    if(!['owner','admin','principal','super_admin'].includes(org.inviter_role))return c.json({success:false,error:'Only organization owners or administrators can invite members.'},403);
    const roles:Record<string,string[]>={business:['admin','accountant','viewer'],accountant:['senior_associate','associate','viewer'],developer:['developer','viewer'],admin:['operations','support','finance']};
    if(!(roles[org.workspace_type]||[]).includes(role))return c.json({success:false,error:'The selected role is not available in this workspace.'},400);
    const existing=await c.env.DB.prepare("SELECT m.id FROM memberships m JOIN users u ON u.id=m.user_id WHERE m.organization_id=? AND u.email=? COLLATE NOCASE AND m.status='ACTIVE'").bind(organizationId,email).first();
    if(existing)return c.json({success:false,error:'This email already has active membership in the organization.'},409);
    const timestamp=nowIso();
    await c.env.DB.prepare("UPDATE organization_invitations SET status='EXPIRED' WHERE organization_id=? AND email=? COLLATE NOCASE AND status='INVITED' AND expires_at<=?").bind(organizationId,email,timestamp).run();
    const pending=await c.env.DB.prepare("SELECT id FROM organization_invitations WHERE organization_id=? AND email=? COLLATE NOCASE AND status='INVITED' AND expires_at>? LIMIT 1").bind(organizationId,email,timestamp).first();
    if(pending)return c.json({success:false,error:'A pending invitation already exists for this email. Resend it from the team list.'},409);
    const token=createOpaqueToken(),id=newId('oinv'),expiresAt=new Date(Date.now()+7*24*60*60*1000).toISOString();
    await c.env.DB.prepare("INSERT INTO organization_invitations (id,organization_id,email,role,token_hash,status,expires_at,created_by,created_at) VALUES (?,?,?,?,?,'INVITED',?,?,?)").bind(id,organizationId,email,role,await sha256(token),expiresAt,auth.userId,timestamp).run();
    const base=(c.env.APP_BASE_URL||'https://gst.iapfsai.com').replace(/\/$/,'');
    const url=`${base}/invitations/team?token=${encodeURIComponent(token)}`;
    const mail=await sendTransactionalEmail(c.env,email,'IAPFSAI GST Cloud workspace invitation',safeEmailHtml('Workspace invitation',`${auth.fullName} invited you to join an organization workspace as ${role}.`,url));
    await writeAudit(c.env.DB,{organizationId,userId:auth.userId,action:'WORKSPACE_MEMBER_INVITED',entityType:'organization_invitation',entityId:id,metadata:{email,role}});
    return c.json({success:true,invitation:{id,email,role,status:'INVITED',expiresAt},emailDelivery:mail.sent?'sent':mail.reason==='NOT_CONFIGURED'?'not_configured':'failed',message:mail.sent?'Invitation sent. The member must sign in with the invited email and accept the link.':'Invitation saved but email was not delivered. Configure transactional email before the invite can be accepted.'},201);
  } catch(err) {
    return c.json({success:false,error:err instanceof Error&&err.message.includes('UNIQUE')?'An active invitation already exists for this email.':'Unable to create invitation.'},409);
  }
});

app.post('/api/organizations/:id/invitations/:invitationId/resend', async (c) => {
  const auth=c.get('auth'),organizationId=c.req.param('id'),invitationId=c.req.param('invitationId');
  const invite=await c.env.DB.prepare("SELECT oi.id,oi.email,oi.role,m.role AS inviter_role FROM organization_invitations oi JOIN memberships m ON m.organization_id=oi.organization_id JOIN organizations active_org ON active_org.id=m.organization_id AND active_org.status='ACTIVE' WHERE oi.id=? AND oi.organization_id=? AND m.user_id=? AND m.status='ACTIVE' LIMIT 1").bind(invitationId,organizationId,auth.userId).first<{id:string;email:string;role:string;inviter_role:string}>();
  if(!invite||!['owner','admin','principal','super_admin'].includes(invite.inviter_role))return c.json({success:false,error:'Organization administrator access required.'},403);
  const state=await c.env.DB.prepare("SELECT status FROM organization_invitations WHERE id=?").bind(invitationId).first<{status:string}>();
  if(state?.status!=='INVITED')return c.json({success:false,error:'Only pending invitations can be resent.'},409);
  const token=createOpaqueToken(),timestamp=nowIso(),expiresAt=new Date(Date.now()+7*24*60*60*1000).toISOString();
  await c.env.DB.prepare("UPDATE organization_invitations SET token_hash=?,expires_at=?,created_at=? WHERE id=? AND status='INVITED'").bind(await sha256(token),expiresAt,timestamp,invitationId).run();
  const base=(c.env.APP_BASE_URL||'https://gst.iapfsai.com').replace(/\/$/,'');
  const url=`${base}/invitations/team?token=${encodeURIComponent(token)}`;
  const mail=await sendTransactionalEmail(c.env,invite.email,'IAPFSAI GST Cloud workspace invitation',safeEmailHtml('Workspace invitation',`You have been invited to join a workspace as ${invite.role}.`,url));
  return c.json({success:true,emailDelivery:mail.sent?'sent':mail.reason==='NOT_CONFIGURED'?'not_configured':'failed',message:mail.sent?'A fresh invitation link was emailed.':'The invitation link could not be delivered. Configure the email provider and try again.'});
});

app.post('/api/organizations/invitations/accept', async (c) => {
  const auth=c.get('auth'),body=await c.req.json<{token:string}>();
  if(!body.token)return c.json({success:false,error:'Invitation token is required.'},400);
  const invite=await c.env.DB.prepare("SELECT oi.id,oi.organization_id,oi.email,oi.role,oi.status,o.workspace_type FROM organization_invitations oi JOIN organizations o ON o.id=oi.organization_id WHERE oi.token_hash=? AND oi.status='INVITED' AND oi.expires_at>? AND o.status='ACTIVE' LIMIT 1").bind(await sha256(body.token),nowIso()).first<{id:string;organization_id:string;email:string;role:string;status:string;workspace_type:string}>();
  if(!invite)return c.json({success:false,error:'Invitation is invalid, expired or already accepted.'},400);
  if(invite.email.toLowerCase()!==auth.email.toLowerCase())return c.json({success:false,error:'Sign in using the exact email address to which this invitation was sent.'},403);
  const timestamp=nowIso();
  const existingMembership=await c.env.DB.prepare('SELECT id,status FROM memberships WHERE user_id=? AND organization_id=?').bind(auth.userId,invite.organization_id).first<{id:string;status:string}>();
  if(existingMembership?.status==='ACTIVE')return c.json({success:false,error:'You are already an active member of this organization.'},409);
  try{
    await c.env.DB.batch([
      existingMembership
        ? c.env.DB.prepare("UPDATE memberships SET workspace_type=?,role=?,status='ACTIVE',created_at=? WHERE id=?").bind(invite.workspace_type,invite.role,timestamp,existingMembership.id)
        : c.env.DB.prepare("INSERT INTO memberships (id,user_id,organization_id,workspace_type,role,status,created_at) VALUES (?,?,?,?,?,'ACTIVE',?)").bind(newId('mem'),auth.userId,invite.organization_id,invite.workspace_type,invite.role,timestamp),
      c.env.DB.prepare("UPDATE organization_invitations SET status='ACCEPTED',accepted_at=?,accepted_by_user_id=? WHERE id=? AND status='INVITED'").bind(timestamp,auth.userId,invite.id),
      c.env.DB.prepare("INSERT INTO audit_logs (id,organization_id,user_id,action,entity_type,entity_id,created_at) VALUES (?,?,?,?,?,?,?)").bind(newId('aud'),invite.organization_id,auth.userId,'WORKSPACE_INVITATION_ACCEPTED','organization_invitation',invite.id,timestamp),
    ]);
    return c.json({success:true,message:'Workspace invitation accepted. Your new workspace is available.'});
  }catch(err){
    return c.json({success:false,error:err instanceof Error&&err.message.includes('UNIQUE')?'You are already a member of this organization.':'Unable to accept invitation.'},409);
  }
});

app.delete('/api/organizations/:id/members/:membershipId', async (c) => {
  const auth=c.get('auth'),organizationId=c.req.param('id'),membershipId=c.req.param('membershipId');
  const owner=await c.env.DB.prepare("SELECT role FROM memberships WHERE organization_id=? AND user_id=? AND status='ACTIVE' AND organization_id IN (SELECT id FROM organizations WHERE status='ACTIVE')").bind(organizationId,auth.userId).first<{role:string}>();
  if(!owner||!['owner','admin','principal','super_admin'].includes(owner.role))return c.json({success:false,error:'Organization administrator access required.'},403);
  const target=await c.env.DB.prepare('SELECT user_id,role FROM memberships WHERE id=? AND organization_id=?').bind(membershipId,organizationId).first<{user_id:string;role:string}>();
  if(!target)return c.json({success:false,error:'Membership not found.'},404);
  if(target.user_id===auth.userId||target.role==='owner')return c.json({success:false,error:'You cannot revoke your own membership or the organization owner.'},400);
  await c.env.DB.prepare("UPDATE memberships SET status='REVOKED' WHERE id=?").bind(membershipId).run();
  await writeAudit(c.env.DB,{organizationId,userId:auth.userId,action:'WORKSPACE_MEMBER_REVOKED',entityType:'membership',entityId:membershipId});
  return c.json({success:true,message:'Workspace membership revoked.'});
});

app.get('/api/organizations/:id', async (c) => {
  const auth=c.get('auth'),id=c.req.param('id');
  const row=await c.env.DB.prepare("SELECT o.* FROM organizations o JOIN memberships m ON m.organization_id=o.id JOIN organizations active_org ON active_org.id=m.organization_id AND active_org.status='ACTIVE' WHERE o.id=? AND m.user_id=? AND m.status='ACTIVE' AND o.status='ACTIVE' LIMIT 1").bind(id,auth.userId).first();
  if(!row)return c.json({success:false,error:'Organization not found.'},404);
  return c.json({success:true,organization:row});
});

app.patch('/api/organizations/:id', async (c) => {
  const auth=c.get('auth'),id=c.req.param('id');
  const body=await c.req.json<{name:string;legalName:string;stateCode:string}>();
  const member=await c.env.DB.prepare("SELECT role FROM memberships WHERE organization_id=? AND user_id=? AND status='ACTIVE' AND organization_id IN (SELECT id FROM organizations WHERE status='ACTIVE') LIMIT 1").bind(id,auth.userId).first<{role:string}>();
  if(!member)return c.json({success:false,error:'Organization access required.'},403);
  if(!['owner','admin','principal','super_admin'].includes(member.role))return c.json({success:false,error:'You do not have permission to edit organization details.'},403);
  const name=String(body.name||'').trim(),legalName=String(body.legalName||'').trim(),stateCode=String(body.stateCode||'');
  if(name.length<2||name.length>150||legalName.length<2||legalName.length>200||!gstStateCodes.has(stateCode))return c.json({success:false,error:'Enter a valid organization name, legal name and state code.'},400);
  const timestamp=nowIso();
  await c.env.DB.prepare('UPDATE organizations SET name=?,legal_name=?,state_code=?,updated_at=? WHERE id=?').bind(name,legalName,stateCode,timestamp,id).run();
  await writeAudit(c.env.DB,{organizationId:id,userId:auth.userId,action:'ORGANIZATION_PROFILE_UPDATED',entityType:'organization',entityId:id});
  return c.json({success:true,organization:{id,name,legal_name:legalName,state_code:stateCode,updated_at:timestamp}});
});

app.get('/api/gstins', async (c) => {
  const auth = c.get('auth');
  const orgId = c.req.query('organizationId');
  const result = await c.env.DB.prepare(
    "SELECT g.* FROM gst_registrations g JOIN memberships m ON m.organization_id=g.organization_id JOIN organizations active_org ON active_org.id=m.organization_id AND active_org.status='ACTIVE' WHERE m.user_id=? AND m.status='ACTIVE' AND (? IS NULL OR g.organization_id=?) ORDER BY g.created_at DESC"
  ).bind(auth.userId,orgId || null,orgId || null).all();
  return c.json({success:true,gstins:result.results || []});
});


app.get('/api/gstins/:id', async (c) => {
  const auth=c.get('auth'), id=c.req.param('id');
  const row=await c.env.DB.prepare("SELECT g.* FROM gst_registrations g JOIN memberships m ON m.organization_id=g.organization_id JOIN organizations active_org ON active_org.id=m.organization_id AND active_org.status='ACTIVE' WHERE g.id=? AND m.user_id=? AND m.status='ACTIVE' LIMIT 1").bind(id,auth.userId).first();
  if(!row) return c.json({success:false,error:'GSTIN registration not found.'},404);
  return c.json({success:true,gstin:row});
});

app.post('/api/gstins/:id/verify', async (c) => {
  const auth=c.get('auth'), id=c.req.param('id');
  const row=await c.env.DB.prepare("SELECT g.id,g.organization_id FROM gst_registrations g JOIN memberships m ON m.organization_id=g.organization_id JOIN organizations active_org ON active_org.id=m.organization_id AND active_org.status='ACTIVE' WHERE g.id=? AND m.user_id=? AND m.status='ACTIVE' LIMIT 1").bind(id,auth.userId).first<{id:string;organization_id:string}>();
  if(!row) return c.json({success:false,error:'GSTIN registration not found.'},404);
  return c.json({success:false,code:'GSTN_PROVIDER_NOT_CONFIGURED',error:'Live GSTIN verification is unavailable because an approved GSTN/GSP provider adapter and credentials have not been configured. The GSTIN remains unverified.'},503);
});

app.post('/api/gstins', async (c) => {
  try {
    const auth = c.get('auth');
    const body = await c.req.json<{organizationId:string;gstin:string;legalName:string;tradeName?:string;stateCode:string;registrationType?:string}>();
    const gstin = String(body.gstin || '').trim().toUpperCase();
    const legalName = String(body.legalName || '').trim();
    const stateCode = String(body.stateCode || '');
    if (!body.organizationId || !gstinPattern.test(gstin) || gstin.slice(0,2)!==stateCode || legalName.length<2 || !gstStateCodes.has(stateCode)) {
      return c.json({success:false,error:'Provide a valid GSTIN, matching state code and legal name.'},400);
    }
    const membership = await c.env.DB.prepare("SELECT role,workspace_type FROM memberships WHERE user_id=? AND organization_id=? AND status='ACTIVE' AND organization_id IN (SELECT id FROM organizations WHERE status='ACTIVE')").bind(auth.userId,body.organizationId).first<{role:string;workspace_type:string}>();
    if (!membership || membership.workspace_type!=='business' || !['owner','admin','accountant'].includes(membership.role)) return c.json({success:false,error:'Business administrator or accountant permission is required to add a GSTIN.'},403);
    const id = newId('gst'), timestamp = nowIso();
    await c.env.DB.prepare("INSERT INTO gst_registrations (id,organization_id,gstin,legal_name,trade_name,state_code,registration_type,status,created_at,updated_at) VALUES (?,?,?,?,?,?,?,?,?,?)")
      .bind(id,body.organizationId,gstin,legalName,body.tradeName?.trim() || null,stateCode,body.registrationType || 'REGULAR','UNVERIFIED',timestamp,timestamp).run();
    await writeAudit(c.env.DB,{organizationId:body.organizationId,userId:auth.userId,action:'GSTIN_ADDED',entityType:'gst_registration',entityId:id});
    return c.json({success:true,gstin:{id,gstin,legalName,tradeName:body.tradeName || null,stateCode,status:'UNVERIFIED'},message:'GSTIN saved. Government verification is pending; no live GSTN lookup is configured.'},201);
  } catch (err) {
    const message = err instanceof Error && err.message.includes('UNIQUE') ? 'This GSTIN is already registered in this organization.' : 'Unable to save GSTIN.';
    return c.json({success:false,error:message},409);
  }
});

app.get('/api/invoices', async (c) => {
  const auth = c.get('auth');
  const organizationId = c.req.query('organizationId');
  const status = c.req.query('status');
  const query = c.req.query('q');
  const conditions = ["m.user_id=?","m.status='ACTIVE'"];
  const values: Array<string | number | null> = [auth.userId];
  if (organizationId) { conditions.push('i.organization_id=?'); values.push(organizationId); }
  if (status) { conditions.push('i.status=?'); values.push(status); }
  if (query) { conditions.push('(i.invoice_number LIKE ? OR i.buyer_name LIKE ? OR i.buyer_gstin LIKE ?)'); const term = \`%\${query.slice(0,80)}%\`; values.push(term,term,term); }
  const rows = await c.env.DB.prepare(
    \`SELECT i.* FROM invoices i JOIN memberships m ON m.organization_id=i.organization_id JOIN organizations active_org ON active_org.id=m.organization_id AND active_org.status='ACTIVE' WHERE \${conditions.join(' AND ')} ORDER BY i.invoice_date DESC,i.created_at DESC LIMIT 500\`
  ).bind(...values).all<Record<string, unknown>>();
  const invoiceRows = rows.results || [];
  if (!invoiceRows.length) return c.json({success:true,invoices:[]});
  const ids = invoiceRows.map((row) => String(row.id));
  const placeholders = ids.map(() => '?').join(',');
  const itemRows = await c.env.DB.prepare(\`SELECT * FROM invoice_items WHERE invoice_id IN (\${placeholders}) ORDER BY line_number\`).bind(...ids).all<Record<string, unknown>>();
  const byInvoice = new Map<string, Record<string, unknown>[]>();
  for (const item of itemRows.results || []) {
    const key = String(item.invoice_id);
    byInvoice.set(key,[...(byInvoice.get(key) || []),item]);
  }
  return c.json({success:true,invoices:invoiceRows.map((row)=>({...row,items:byInvoice.get(String(row.id)) || []}))});
});

app.post('/api/invoices', async (c) => {
  try {
    const auth = c.get('auth');
    const body = await c.req.json<{
      organizationId:string;gstRegistrationId:string;invoiceNumber:string;documentType:'INV';
      invoiceDate:string;placeOfSupply:string;buyerGstin?:string;buyerName:string;buyerAddress?:string;buyerStateCode?:string;
      reverseCharge?:boolean;notes?:string;items:Array<{description:string;hsnSac:string;quantity:number;unit:string;unitPrice:number;discountPercent?:number;gstRate?:number | null;cess?:number}>;
    }>();
    if (!body.organizationId || !body.gstRegistrationId || !isValidInvoiceNumber(body.invoiceNumber || '') ||
        !isValidInvoiceDate(body.invoiceDate || '') || !gstStateCodes.has(body.placeOfSupply || '') ||
        body.documentType !== 'INV' || body.reverseCharge === true || !String(body.buyerName || '').trim() ||
        !Array.isArray(body.items) || body.items.length<1 || body.items.length>500) {
      return c.json({success:false,error:'Invoice header or line items are incomplete or invalid.'},400);
    }
    const access = await c.env.DB.prepare(
      "SELECT g.id,g.gstin,g.state_code,m.role,m.workspace_type FROM gst_registrations g JOIN memberships m ON m.organization_id=g.organization_id JOIN organizations active_org ON active_org.id=m.organization_id AND active_org.status='ACTIVE' WHERE g.id=? AND g.organization_id=? AND m.user_id=? AND m.status='ACTIVE' LIMIT 1"
    ).bind(body.gstRegistrationId,body.organizationId,auth.userId).first<{id:string;gstin:string;state_code:string;role:string;workspace_type:string}>();
    if (!access || access.workspace_type!=='business' || !['owner','admin','accountant'].includes(access.role)) return c.json({success:false,error:'Business invoice creation permission is required for this GSTIN.'},403);
    const buyerGstin = String(body.buyerGstin || '').trim().toUpperCase();
    if (buyerGstin && !gstinPattern.test(buyerGstin)) return c.json({success:false,error:'Buyer GSTIN format is invalid.'},400);
    const buyerStateCode=String(body.buyerStateCode || body.placeOfSupply);
    if(!gstStateCodes.has(buyerStateCode) || (buyerGstin && buyerGstin.slice(0,2)!==buyerStateCode))return c.json({success:false,error:'Buyer state code must be valid and match the buyer GSTIN state prefix.'},400);
    const isIntra = access.state_code === body.placeOfSupply;
    const round = (value:number) => Math.round((value + Number.EPSILON) * 100) / 100;
    const computed = body.items.map((item,index) => {
      const quantity = Number(item.quantity), unitPrice = Number(item.unitPrice), discount = Number(item.discountPercent || 0), rate = Number(item.gstRate), cess = Number(item.cess || 0);
      if (!String(item.description || '').trim() || !/^(\d{4}|\d{6}|\d{8})$/.test(String(item.hsnSac || '').trim()) || !Number.isFinite(quantity) || quantity<=0 || quantity>1000000000 || !Number.isFinite(unitPrice) || unitPrice<0 || unitPrice>1000000000000 || !Number.isFinite(discount) || discount<0 || discount>100 || !isValidGstRate(rate) || item.gstRate === null || item.gstRate === undefined || !Number.isFinite(cess) || cess<0) throw new Error(\`Invalid invoice item at line \${index+1}.\`);
      const amounts = calculateTaxComponents({quantity,unitPrice,discountPercent:discount,gstRate:rate,cess}, isIntra);
      return {id:newId('itm'),lineNumber:index+1,description:String(item.description).trim(),hsnSac:String(item.hsnSac).trim(),quantity,unit:String(item.unit || 'OTH').trim(),unitPrice,discountPercent:discount,taxableValue:amounts.taxableValue,gstRate:rate,cgst:amounts.cgst,sgst:amounts.sgst,igst:amounts.igst,cess:amounts.cess,lineTotal:amounts.lineTotal};
    });
    const rawTotals = computed.reduce((acc,item)=>({taxable:acc.taxable+item.taxableValue,cgst:acc.cgst+item.cgst,sgst:acc.sgst+item.sgst,igst:acc.igst+item.igst,cess:acc.cess+item.cess,total:acc.total+item.lineTotal}),{taxable:0,cgst:0,sgst:0,igst:0,cess:0,total:0});
    const totals={taxable:round(rawTotals.taxable),cgst:round(rawTotals.cgst),sgst:round(rawTotals.sgst),igst:round(rawTotals.igst),cess:round(rawTotals.cess),total:round(rawTotals.total)};
    const timestamp=nowIso(), invoiceId=newId('inv');
    const statements = [
      c.env.DB.prepare('INSERT INTO invoices (id,organization_id,gst_registration_id,invoice_number,document_type,invoice_date,place_of_supply,buyer_gstin,buyer_name,buyer_address,buyer_state_code,reverse_charge,notes,status,taxable_value,cgst,sgst,igst,cess,grand_total,created_by,created_at,updated_at) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)')
        .bind(invoiceId,body.organizationId,body.gstRegistrationId,body.invoiceNumber,body.documentType,body.invoiceDate,body.placeOfSupply,buyerGstin || null,String(body.buyerName).trim(),body.buyerAddress || null,body.buyerStateCode || body.placeOfSupply,body.reverseCharge ? 1 : 0,body.notes || null,'DRAFT',round(totals.taxable),round(totals.cgst),round(totals.sgst),round(totals.igst),round(totals.cess),round(totals.total),auth.userId,timestamp,timestamp),
      ...computed.map((item)=>c.env.DB.prepare('INSERT INTO invoice_items (id,invoice_id,line_number,description,hsn_sac,quantity,unit,unit_price,discount_percent,taxable_value,gst_rate,cgst,sgst,igst,cess,line_total) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)')
        .bind(item.id,invoiceId,item.lineNumber,item.description,item.hsnSac,item.quantity,item.unit,item.unitPrice,item.discountPercent,item.taxableValue,item.gstRate,item.cgst,item.sgst,item.igst,item.cess,item.lineTotal)),
      c.env.DB.prepare('INSERT INTO audit_logs (id,organization_id,user_id,action,entity_type,entity_id,metadata,created_at) VALUES (?,?,?,?,?,?,?,?)')
        .bind(newId('aud'),body.organizationId,auth.userId,'INVOICE_DRAFT_CREATED','invoice',invoiceId,JSON.stringify({invoiceNumber:body.invoiceNumber,grandTotal:round(totals.total)}),timestamp),
    ];
    await c.env.DB.batch(statements);
    return c.json({success:true,invoice:{id:invoiceId,invoiceNumber:body.invoiceNumber,status:'DRAFT',...totals,items:computed},message:'Draft invoice saved. No IRN or government submission has been made.'},201);
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unable to create invoice.';
    const status = message.includes('UNIQUE') ? 409 : 400;
    return c.json({success:false,error:message.includes('UNIQUE') ? 'This invoice number already exists for the selected GSTIN.' : message},status);
  }
});

app.get('/api/invoices/:id', async (c) => {
  const auth=c.get('auth'), id=c.req.param('id');
  const invoice=await c.env.DB.prepare("SELECT i.* FROM invoices i JOIN memberships m ON m.organization_id=i.organization_id JOIN organizations active_org ON active_org.id=m.organization_id AND active_org.status='ACTIVE' WHERE i.id=? AND m.user_id=? AND m.status='ACTIVE' LIMIT 1").bind(id,auth.userId).first<Record<string,unknown>>();
  if(!invoice) return c.json({success:false,error:'Invoice not found.'},404);
  const items=await c.env.DB.prepare('SELECT * FROM invoice_items WHERE invoice_id=? ORDER BY line_number').bind(id).all();
  return c.json({success:true,invoice:{...invoice,items:items.results || []}});
});


app.put('/api/invoices/:id', async (c) => {
  try {
    const auth=c.get('auth'),id=c.req.param('id');
    const body=await c.req.json<{
      organizationId:string;gstRegistrationId:string;invoiceNumber:string;documentType:'INV';
      invoiceDate:string;placeOfSupply:string;buyerGstin?:string;buyerName:string;buyerAddress?:string;buyerStateCode?:string;
      reverseCharge?:boolean;notes?:string;items:Array<{description:string;hsnSac:string;quantity:number;unit:string;unitPrice:number;discountPercent?:number;gstRate:number;cess?:number}>;
    }>();
    const current=await c.env.DB.prepare("SELECT i.id,i.organization_id,i.status,m.role,m.workspace_type FROM invoices i JOIN memberships m ON m.organization_id=i.organization_id JOIN organizations active_org ON active_org.id=m.organization_id AND active_org.status='ACTIVE' WHERE i.id=? AND m.user_id=? AND m.status='ACTIVE' LIMIT 1").bind(id,auth.userId).first<{id:string;organization_id:string;status:string;role:string;workspace_type:string}>();
    if(!current)return c.json({success:false,error:'Invoice not found.'},404);
    if(current.workspace_type!=='business'||!['owner','admin','accountant'].includes(current.role))return c.json({success:false,error:'Business invoice editing permission is required.'},403);
    if(current.status!=='DRAFT')return c.json({success:false,error:'Only draft invoices can be edited.'},409);
    if(body.organizationId!==current.organization_id)return c.json({success:false,error:'Invoice organization cannot be changed.'},400);
    if(!body.gstRegistrationId||! isValidInvoiceNumber(body.invoiceNumber || '')||!isValidInvoiceDate(body.invoiceDate||'')||!gstStateCodes.has(body.placeOfSupply||'')||body.documentType!=='INV'||body.reverseCharge===true||!String(body.buyerName||'').trim()||!Array.isArray(body.items)||body.items.length<1||body.items.length>500)return c.json({success:false,error:'Invoice header or line items are incomplete or invalid.'},400);
    const supplier=await c.env.DB.prepare("SELECT g.id,g.state_code FROM gst_registrations g WHERE g.id=? AND g.organization_id=?").bind(body.gstRegistrationId,current.organization_id).first<{id:string;state_code:string}>();
    if(!supplier)return c.json({success:false,error:'Selected supplier GSTIN does not belong to this organization.'},400);
    const duplicate=await c.env.DB.prepare('SELECT id FROM invoices WHERE organization_id=? AND gst_registration_id=? AND invoice_number=? AND id<>?').bind(current.organization_id,body.gstRegistrationId,body.invoiceNumber,id).first();
    if(duplicate)return c.json({success:false,error:'This invoice number already exists for the selected GSTIN.'},409);
    const buyerGstin=String(body.buyerGstin||'').trim().toUpperCase(),buyerStateCode=String(body.buyerStateCode||body.placeOfSupply);
    if(buyerGstin&&!gstinPattern.test(buyerGstin))return c.json({success:false,error:'Buyer GSTIN format is invalid.'},400);
    if(!gstStateCodes.has(buyerStateCode)||(buyerGstin&&buyerGstin.slice(0,2)!==buyerStateCode))return c.json({success:false,error:'Buyer state code must be valid and match the buyer GSTIN state prefix.'},400);
    const isIntra=supplier.state_code===body.placeOfSupply,round=(value:number)=>Math.round((value+Number.EPSILON)*100)/100;
    const computed=body.items.map((item,index)=>{
      const quantity=Number(item.quantity),unitPrice=Number(item.unitPrice),discount=Number(item.discountPercent||0),rate=Number(item.gstRate),cess=Number(item.cess||0);
      if(!String(item.description||'').trim()||! /^(\\d{4}|\\d{6}|\\d{8})$/.test(String(item.hsnSac||'').trim())||!Number.isFinite(quantity)||quantity<=0||quantity>1000000000||!Number.isFinite(unitPrice)||unitPrice<0||unitPrice>1000000000000||!Number.isFinite(discount)||discount<0||discount>100||!isValidGstRate(rate)||item.gstRate===null||item.gstRate===undefined||!Number.isFinite(cess)||cess<0)throw new Error(`Invalid invoice item at line ${index+1}.`);
      const amounts=calculateTaxComponents({quantity,unitPrice,discountPercent:discount,gstRate:rate,cess},isIntra);
      return{id:newId('itm'),lineNumber:index+1,description:String(item.description).trim(),hsnSac:String(item.hsnSac).trim(),quantity,unit:String(item.unit||'OTH').trim(),unitPrice,discountPercent:discount,taxableValue:amounts.taxableValue,gstRate:rate,cgst:amounts.cgst,sgst:amounts.sgst,igst:amounts.igst,cess:amounts.cess,lineTotal:amounts.lineTotal};
    });
    const raw=computed.reduce((acc,item)=>({taxable:acc.taxable+item.taxableValue,cgst:acc.cgst+item.cgst,sgst:acc.sgst+item.sgst,igst:acc.igst+item.igst,cess:acc.cess+item.cess,total:acc.total+item.lineTotal}),{taxable:0,cgst:0,sgst:0,igst:0,cess:0,total:0});
    const totals={taxable:round(raw.taxable),cgst:round(raw.cgst),sgst:round(raw.sgst),igst:round(raw.igst),cess:round(raw.cess),total:round(raw.total)},timestamp=nowIso();
    const statements=[
      c.env.DB.prepare("UPDATE invoices SET gst_registration_id=?,invoice_number=?,document_type='INV',invoice_date=?,place_of_supply=?,buyer_gstin=?,buyer_name=?,buyer_address=?,buyer_state_code=?,reverse_charge=?,notes=?,taxable_value=?,cgst=?,sgst=?,igst=?,cess=?,grand_total=?,updated_at=? WHERE id=? AND status='DRAFT'").bind(body.gstRegistrationId,body.invoiceNumber,body.invoiceDate,body.placeOfSupply,buyerGstin||null,String(body.buyerName).trim(),body.buyerAddress||null,buyerStateCode,body.reverseCharge?1:0,body.notes||null,totals.taxable,totals.cgst,totals.sgst,totals.igst,totals.cess,totals.total,timestamp,id),
      c.env.DB.prepare('DELETE FROM invoice_items WHERE invoice_id=?').bind(id),
      ...computed.map(item=>c.env.DB.prepare('INSERT INTO invoice_items (id,invoice_id,line_number,description,hsn_sac,quantity,unit,unit_price,discount_percent,taxable_value,gst_rate,cgst,sgst,igst,cess,line_total) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)').bind(item.id,id,item.lineNumber,item.description,item.hsnSac,item.quantity,item.unit,item.unitPrice,item.discountPercent,item.taxableValue,item.gstRate,item.cgst,item.sgst,item.igst,item.cess,item.lineTotal)),
      c.env.DB.prepare('INSERT INTO audit_logs (id,organization_id,user_id,action,entity_type,entity_id,metadata,created_at) VALUES (?,?,?,?,?,?,?,?)').bind(newId('aud'),current.organization_id,auth.userId,'INVOICE_DRAFT_UPDATED','invoice',id,JSON.stringify({invoiceNumber:body.invoiceNumber,grandTotal:totals.total}),timestamp),
    ];
    await c.env.DB.batch(statements);
    return c.json({success:true,invoice:{id,invoiceNumber:body.invoiceNumber,status:'DRAFT',...totals,items:computed},message:'Draft invoice updated. No IRN or government submission has been made.'});
  }catch(err){
    return c.json({success:false,error:err instanceof Error?err.message:'Unable to update invoice draft.'},400);
  }
});

app.post('/api/invoices/:id/issue', async (c) => {
  const auth=c.get('auth'), id=c.req.param('id'), timestamp=nowIso();
  const invoice=await c.env.DB.prepare("SELECT i.id,i.organization_id,i.status,m.role,m.workspace_type FROM invoices i JOIN memberships m ON m.organization_id=i.organization_id JOIN organizations active_org ON active_org.id=m.organization_id AND active_org.status='ACTIVE' WHERE i.id=? AND m.user_id=? AND m.status='ACTIVE' LIMIT 1").bind(id,auth.userId).first<{id:string;organization_id:string;status:string;role:string;workspace_type:string}>();
  if(!invoice) return c.json({success:false,error:'Invoice not found.'},404);
  if(invoice.workspace_type!=='business'||!['owner','admin','accountant'].includes(invoice.role))return c.json({success:false,error:'You do not have permission to issue invoices.'},403);
  if(invoice.status!=='DRAFT') return c.json({success:false,error:'Only draft invoices can be issued.'},409);
  const issued=await c.env.DB.prepare("UPDATE invoices SET status='ISSUED',updated_at=? WHERE id=? AND status='DRAFT'").bind(timestamp,id).run();
  if(!issued.meta.changes)return c.json({success:false,error:'Invoice status changed concurrently. Refresh and try again.'},409);
  await writeAudit(c.env.DB,{organizationId:invoice.organization_id,userId:auth.userId,action:'INVOICE_ISSUED',entityType:'invoice',entityId:id});
  return c.json({success:true,message:'Invoice issued in the application. This does not generate an IRN or submit anything to GSTN.'});
});

app.delete('/api/invoices/:id', async (c) => {
  const auth=c.get('auth'), id=c.req.param('id');
  const invoice=await c.env.DB.prepare("SELECT i.id,i.organization_id,i.status,m.role,m.workspace_type FROM invoices i JOIN memberships m ON m.organization_id=i.organization_id JOIN organizations active_org ON active_org.id=m.organization_id AND active_org.status='ACTIVE' WHERE i.id=? AND m.user_id=? AND m.status='ACTIVE' LIMIT 1").bind(id,auth.userId).first<{id:string;organization_id:string;status:string;role:string;workspace_type:string}>();
  if(!invoice) return c.json({success:false,error:'Invoice not found.'},404);
  if(invoice.workspace_type!=='business'||!['owner','admin','accountant'].includes(invoice.role))return c.json({success:false,error:'You do not have permission to delete invoices.'},403);
  if(invoice.status!=='DRAFT') return c.json({success:false,error:'Only draft invoices can be deleted. Issued documents must be handled through a credit/debit note or lawful cancellation process.'},409);
  await c.env.DB.batch([
    c.env.DB.prepare('DELETE FROM invoice_items WHERE invoice_id=?').bind(id),
    c.env.DB.prepare('DELETE FROM invoices WHERE id=? AND status=\'DRAFT\'').bind(id),
    c.env.DB.prepare('INSERT INTO audit_logs (id,organization_id,user_id,action,entity_type,entity_id,created_at) VALUES (?,?,?,?,?,?,?)').bind(newId('aud'),invoice.organization_id,auth.userId,'INVOICE_DRAFT_DELETED','invoice',id,nowIso()),
  ]);
  return c.json({success:true,message:'Draft invoice deleted.'});
});


app.get('/api/eway-bills', async (c) => {
  const auth=c.get('auth'), organizationId=c.req.query('organizationId');
  const rows=await c.env.DB.prepare(
    "SELECT e.* FROM eway_bills e JOIN memberships m ON m.organization_id=e.organization_id JOIN organizations active_org ON active_org.id=m.organization_id AND active_org.status='ACTIVE' WHERE m.user_id=? AND m.status='ACTIVE' AND (? IS NULL OR e.organization_id=?) ORDER BY e.created_at DESC LIMIT 500"
  ).bind(auth.userId,organizationId || null,organizationId || null).all();
  return c.json({success:true,ewayBills:rows.results || []});
});

app.post('/api/eway-bills', async (c) => {
  try {
    const auth=c.get('auth');
    const body=await c.req.json<{organizationId:string;invoiceId:string;supplyType:'OUTWARD'|'INWARD';transportMode:'ROAD'|'RAIL'|'AIR'|'SHIP';vehicleNumber?:string;transporterId?:string;transporterName?:string;distanceKm:number}>();
    const distance=Number(body.distanceKm);
    if(!body.organizationId || !body.invoiceId || !['OUTWARD','INWARD'].includes(body.supplyType) || !['ROAD','RAIL','AIR','SHIP'].includes(body.transportMode) || !Number.isInteger(distance) || distance<1 || distance>10000) {
      return c.json({success:false,error:'Provide valid invoice, supply type, transport mode and distance.'},400);
    }
    if(body.transportMode==='ROAD' && !String(body.vehicleNumber || '').trim() && !String(body.transporterId || '').trim()) {
      return c.json({success:false,error:'For road transport, provide a vehicle number or transporter ID.'},400);
    }
    const invoice=await c.env.DB.prepare(
      "SELECT i.id,i.organization_id,i.invoice_number,i.invoice_date,i.status,i.grand_total,m.role,m.workspace_type FROM invoices i JOIN memberships m ON m.organization_id=i.organization_id JOIN organizations active_org ON active_org.id=m.organization_id AND active_org.status='ACTIVE' WHERE i.id=? AND i.organization_id=? AND m.user_id=? AND m.status='ACTIVE' LIMIT 1"
    ).bind(body.invoiceId,body.organizationId,auth.userId).first<{id:string;organization_id:string;invoice_number:string;invoice_date:string;status:string;grand_total:number;role:string;workspace_type:string}>();
    if(!invoice) return c.json({success:false,error:'Invoice not found in the selected organization.'},404);
    if(invoice.workspace_type!=='business'||!['owner','admin','accountant'].includes(invoice.role))return c.json({success:false,error:'Business invoice permissions are required to create an E-Way Bill draft.'},403);
    if(invoice.status==='DRAFT') return c.json({success:false,error:'Issue the invoice record before creating an e-way bill draft.'},409);
    const timestamp=nowIso(),id=newId('ewb');
    await c.env.DB.prepare("INSERT INTO eway_bills (id,organization_id,invoice_id,document_number,document_date,supply_type,transport_mode,vehicle_number,transporter_id,transporter_name,distance_km,status,created_by,created_at,updated_at) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)")
      .bind(id,body.organizationId,body.invoiceId,invoice.invoice_number,invoice.invoice_date,body.supplyType,body.transportMode,body.vehicleNumber?.trim() || null,body.transporterId?.trim() || null,body.transporterName?.trim() || null,distance,'DRAFT',auth.userId,timestamp,timestamp).run();
    await writeAudit(c.env.DB,{organizationId:body.organizationId,userId:auth.userId,action:'EWAY_BILL_DRAFT_CREATED',entityType:'eway_bill',entityId:id});
    const threshold=ewayBillThresholdAdvisory(Number(invoice.grand_total || 0));
    return c.json({success:true,ewayBill:{id,status:'DRAFT',documentNumber:invoice.invoice_number,distanceKm:distance,consignmentValue:Number(invoice.grand_total || 0),threshold},message:'E-way Bill draft saved. The ₹50,000 threshold is a general rule only; exemptions and special cases must be checked. No NIC portal submission has been made.'},201);
  } catch(err) {
    return c.json({success:false,error:err instanceof Error?err.message:'Unable to save e-way bill draft.'},400);
  }
});

app.post('/api/eway-bills/:id/generate', async (c) => {
  const auth=c.get('auth'),id=c.req.param('id');
  const row=await c.env.DB.prepare("SELECT e.id FROM eway_bills e JOIN memberships m ON m.organization_id=e.organization_id JOIN organizations active_org ON active_org.id=m.organization_id AND active_org.status='ACTIVE' WHERE e.id=? AND m.user_id=? AND m.status='ACTIVE'").bind(id,auth.userId).first();
  if(!row)return c.json({success:false,error:'E-way Bill draft not found.'},404);
  return c.json({success:false,code:'NIC_PROVIDER_NOT_CONFIGURED',error:'E-way Bill generation is disabled until an approved NIC/GSP adapter, credentials and environment are configured. The draft remains saved.'},503);
});

app.post('/api/eway-bills/:id/cancel', async (c) => {
  const auth=c.get('auth'),id=c.req.param('id');
  const row=await c.env.DB.prepare("SELECT e.id FROM eway_bills e JOIN memberships m ON m.organization_id=e.organization_id JOIN organizations active_org ON active_org.id=m.organization_id AND active_org.status='ACTIVE' WHERE e.id=? AND m.user_id=? AND m.status='ACTIVE'").bind(id,auth.userId).first();
  if(!row)return c.json({success:false,error:'E-way Bill not found.'},404);
  return c.json({success:false,code:'NIC_PROVIDER_NOT_CONFIGURED',error:'Cancellation requires a live NIC/GSP integration. No cancellation request was sent.'},503);
});


app.use('/api/accountant/*', requireAuth);


app.get('/api/accountant/overview', async (c) => {
  const auth=c.get('auth'),organizationId=c.req.query('organizationId');
  const access=await c.env.DB.prepare("SELECT id FROM memberships WHERE user_id=? AND organization_id=? AND workspace_type='accountant' AND status='ACTIVE' AND organization_id IN (SELECT id FROM organizations WHERE status='ACTIVE')").bind(auth.userId,organizationId || '').first();
  if(!access)return c.json({success:false,error:'Accountant workspace access required.'},403);
  const [active,pending,revoked,invoices,clients]=await Promise.all([
    c.env.DB.prepare("SELECT COUNT(*) AS total FROM accountant_clients WHERE accountant_organization_id=? AND status='ACTIVE'").bind(organizationId).first<{total:number}>(),
    c.env.DB.prepare("SELECT COUNT(*) AS total FROM accountant_clients WHERE accountant_organization_id=? AND status='INVITED'").bind(organizationId).first<{total:number}>(),
    c.env.DB.prepare("SELECT COUNT(*) AS total FROM accountant_clients WHERE accountant_organization_id=? AND status='REVOKED'").bind(organizationId).first<{total:number}>(),
    c.env.DB.prepare("SELECT COUNT(*) AS total FROM invoices i JOIN accountant_clients ac ON ac.client_organization_id=i.organization_id WHERE ac.accountant_organization_id=? AND ac.status='ACTIVE'").bind(organizationId).first<{total:number}>(),
    c.env.DB.prepare("SELECT id,client_name,client_gstin,client_email,status,client_organization_id,created_at FROM accountant_clients WHERE accountant_organization_id=? ORDER BY created_at DESC LIMIT 8").bind(organizationId).all(),
  ]);
  return c.json({success:true,metrics:{activeClients:active?.total||0,pendingInvitations:pending?.total||0,revokedClients:revoked?.total||0,accessibleInvoices:invoices?.total||0},recentClients:clients.results||[]});
});

app.get('/api/accountant/clients', async (c) => {
  const auth=c.get('auth'), organizationId=c.req.query('organizationId');
  const rows=await c.env.DB.prepare(
    "SELECT ac.* FROM accountant_clients ac JOIN memberships m ON m.organization_id=ac.accountant_organization_id JOIN organizations active_org ON active_org.id=m.organization_id AND active_org.status='ACTIVE' WHERE m.user_id=? AND m.workspace_type='accountant' AND m.status='ACTIVE' AND (? IS NULL OR ac.accountant_organization_id=?) AND (ac.client_organization_id IS NULL OR ac.client_organization_id IN (SELECT id FROM organizations WHERE status='ACTIVE')) ORDER BY ac.created_at DESC"
  ).bind(auth.userId,organizationId || null,organizationId || null).all();
  return c.json({success:true,clients:rows.results || []});
});

app.post('/api/accountant/clients', async (c) => {
  try {
    const auth=c.get('auth');
    const body=await c.req.json<{organizationId:string;clientName:string;clientGstin:string;clientEmail:string;clientMobile?:string;clientStateCode:string}>();
    const gstin=String(body.clientGstin || '').trim().toUpperCase(), email=String(body.clientEmail || '').trim().toLowerCase();
    if(!body.organizationId || String(body.clientName || '').trim().length<2 || !gstinPattern.test(gstin) || !emailPattern.test(email) || !gstStateCodes.has(body.clientStateCode || '') || gstin.slice(0,2)!==body.clientStateCode) {
      return c.json({success:false,error:'Provide a valid client name, GSTIN, email and matching state code.'},400);
    }
    const owner=await c.env.DB.prepare("SELECT role FROM memberships WHERE user_id=? AND organization_id=? AND workspace_type='accountant' AND status='ACTIVE' AND organization_id IN (SELECT id FROM organizations WHERE status='ACTIVE')").bind(auth.userId,body.organizationId).first<{role:string}>();
    if(!owner || !['owner','principal'].includes(owner.role))return c.json({success:false,error:'Accountant owner or principal permission is required to invite clients.'},403);
    const id=newId('acl'),timestamp=nowIso();
    await c.env.DB.prepare("INSERT INTO accountant_clients (id,accountant_organization_id,client_name,client_gstin,client_email,client_mobile,client_state_code,status,created_at,updated_at) VALUES (?,?,?,?,?,?,?,?,?,?)")
      .bind(id,body.organizationId,String(body.clientName).trim(),gstin,email,body.clientMobile || null,body.clientStateCode,'INVITED',timestamp,timestamp).run();
    const token=createOpaqueToken();
    await c.env.DB.prepare("INSERT INTO client_invitations (id,client_id,token_hash,expires_at,created_at) VALUES (?,?,?,?,?)")
      .bind(newId('cinv'),id,await sha256(token),new Date(Date.now()+7*24*60*60*1000).toISOString(),timestamp).run();
    const base=(c.env.APP_BASE_URL || 'https://gst.iapfsai.com').replace(/\/$/,'');
    const inviteUrl=`${base}/invitations/accept?token=${encodeURIComponent(token)}`;
    const mail=await sendTransactionalEmail(c.env,email,'Accountant client access invitation',safeEmailHtml('Accountant client access invitation',`${auth.fullName} invited your business to connect with their accountant workspace.`,inviteUrl));
    await writeAudit(c.env.DB,{organizationId:body.organizationId,userId:auth.userId,action:'ACCOUNTANT_CLIENT_INVITED',entityType:'accountant_client',entityId:id});
    return c.json({success:true,client:{id,clientName:body.clientName,clientGstin:gstin,clientEmail:email,status:'INVITED'},emailDelivery:mail.sent?'sent':mail.reason==='NOT_CONFIGURED'?'not_configured':'failed',message:mail.sent?'Invitation email sent. Client access is pending acceptance.':'Client record saved, but invitation email was not delivered. Configure email delivery and resend before expecting client access.'},201);
  } catch(err) {
    const duplicate=err instanceof Error && err.message.includes('UNIQUE');
    return c.json({success:false,error:duplicate?'This GSTIN is already added to this accountant workspace.':'Unable to create client invitation.'},duplicate?409:400);
  }
});


app.post('/api/accountant/clients/:id/resend-invitation', async (c) => {
  const auth=c.get('auth'),id=c.req.param('id');
  const client=await c.env.DB.prepare("SELECT ac.id,ac.accountant_organization_id,ac.client_email,ac.client_name,m.role FROM accountant_clients ac JOIN memberships m ON m.organization_id=ac.accountant_organization_id JOIN organizations active_org ON active_org.id=m.organization_id AND active_org.status='ACTIVE' WHERE ac.id=? AND m.user_id=? AND m.workspace_type='accountant' AND m.status='ACTIVE' LIMIT 1").bind(id,auth.userId).first<{id:string;accountant_organization_id:string;client_email:string;client_name:string;role:string}>();
  if(!client || !['owner','principal'].includes(client.role))return c.json({success:false,error:'Accountant owner or principal permission is required.'},403);
  const status=await c.env.DB.prepare("SELECT status FROM accountant_clients WHERE id=?").bind(id).first<{status:string}>();
  if(status?.status!=='INVITED')return c.json({success:false,error:'Only pending client invitations can be resent.'},409);
  const token=createOpaqueToken(),timestamp=nowIso(),expiresAt=new Date(Date.now()+7*24*60*60*1000).toISOString();
  await c.env.DB.prepare('UPDATE client_invitations SET accepted_at=? WHERE client_id=? AND accepted_at IS NULL').bind(timestamp,id).run();
  await c.env.DB.prepare("INSERT INTO client_invitations (id,client_id,token_hash,expires_at,created_at) VALUES (?,?,?,?,?)").bind(newId('cinv'),id,await sha256(token),expiresAt,timestamp).run();
  const base=(c.env.APP_BASE_URL||'https://gst.iapfsai.com').replace(/\/$/,'');
  const url=`${base}/invitations/accept?token=${encodeURIComponent(token)}`;
  const mail=await sendTransactionalEmail(c.env,client.client_email,'Accountant client access invitation',safeEmailHtml('Accountant client access invitation',`Please accept the accountant access invitation for ${client.client_name}.`,url));
  return c.json({success:true,emailDelivery:mail.sent?'sent':mail.reason==='NOT_CONFIGURED'?'not_configured':'failed',message:mail.sent?'A fresh invitation link was emailed.':'The link could not be delivered. Configure the email provider and try again.'});
});

app.post('/api/accountant/clients/invitations/accept', async (c) => {
  const auth=c.get('auth');
  const body=await c.req.json<{token:string}>();
  if(!body.token)return c.json({success:false,error:'Invitation token is required.'},400);
  const invite=await c.env.DB.prepare(
    "SELECT ci.id AS invitation_id,ac.id AS client_id,ac.client_gstin,ac.client_email,ac.status FROM client_invitations ci JOIN accountant_clients ac ON ac.id=ci.client_id WHERE ci.token_hash=? AND ci.accepted_at IS NULL AND ci.expires_at>? LIMIT 1"
  ).bind(await sha256(body.token),nowIso()).first<{invitation_id:string;client_id:string;client_gstin:string;client_email:string;status:string}>();
  if(!invite)return c.json({success:false,error:'Invitation is invalid, expired or already accepted.'},400);
  if(invite.client_email.toLowerCase()!==auth.email.toLowerCase())return c.json({success:false,error:'Sign in using the exact email address to which the client invitation was sent.'},403);
  const business=await c.env.DB.prepare(
    "SELECT g.organization_id FROM gst_registrations g JOIN memberships m ON m.organization_id=g.organization_id JOIN organizations active_org ON active_org.id=m.organization_id AND active_org.status='ACTIVE' WHERE g.gstin=? AND m.user_id=? AND m.workspace_type='business' AND m.status='ACTIVE' LIMIT 1"
  ).bind(invite.client_gstin,auth.userId).first<{organization_id:string}>();
  if(!business)return c.json({success:false,error:'To accept this invitation, sign in with an account that has an active business workspace containing the invited GSTIN.'},403);
  const timestamp=nowIso();
  await c.env.DB.batch([
    c.env.DB.prepare("UPDATE client_invitations SET accepted_at=?,accepted_by_user_id=? WHERE id=? AND accepted_at IS NULL").bind(timestamp,auth.userId,invite.invitation_id),
    c.env.DB.prepare("UPDATE accountant_clients SET status='ACTIVE',client_organization_id=?,updated_at=? WHERE id=?").bind(business.organization_id,timestamp,invite.client_id),
    c.env.DB.prepare("INSERT INTO audit_logs (id,organization_id,user_id,action,entity_type,entity_id,created_at) SELECT ?,accountant_organization_id,?,'ACCOUNTANT_CLIENT_ACCEPTED','accountant_client',?,? FROM accountant_clients WHERE id=?").bind(newId('aud'),auth.userId,invite.client_id,timestamp,invite.client_id),
  ]);
  return c.json({success:true,message:'Accountant delegation accepted. Access is now linked to the verified business organization.'});
});

app.delete('/api/accountant/clients/:id', async (c) => {
  const auth=c.get('auth'),id=c.req.param('id');
  const row=await c.env.DB.prepare("SELECT ac.id,ac.accountant_organization_id FROM accountant_clients ac JOIN memberships m ON m.organization_id=ac.accountant_organization_id JOIN organizations active_org ON active_org.id=m.organization_id AND active_org.status='ACTIVE' WHERE ac.id=? AND m.user_id=? AND m.workspace_type='accountant' AND m.role IN ('owner','principal') AND m.status='ACTIVE'").bind(id,auth.userId).first<{id:string;accountant_organization_id:string}>();
  if(!row)return c.json({success:false,error:'Client record not found.'},404);
  await c.env.DB.prepare("UPDATE accountant_clients SET status='REVOKED',updated_at=? WHERE id=?").bind(nowIso(),id).run();
  await writeAudit(c.env.DB,{organizationId:row.accountant_organization_id,userId:auth.userId,action:'ACCOUNTANT_CLIENT_REVOKED',entityType:'accountant_client',entityId:id});
  return c.json({success:true,message:'Accountant access revoked.'});
});


app.use('/api/developer/*', requireAuth);

app.get('/api/developer/credentials', async (c) => {
  const auth=c.get('auth'), organizationId=c.req.query('organizationId');
  const rows=await c.env.DB.prepare(
    "SELECT ac.id,ac.organization_id,ac.name,ac.key_prefix,ac.environment,ac.scopes_json,ac.status,ac.created_at,ac.last_used_at,ac.revoked_at FROM api_credentials ac JOIN memberships m ON m.organization_id=ac.organization_id JOIN organizations active_org ON active_org.id=m.organization_id AND active_org.status='ACTIVE' WHERE m.user_id=? AND m.workspace_type='developer' AND m.status='ACTIVE' AND (? IS NULL OR ac.organization_id=?) ORDER BY ac.created_at DESC"
  ).bind(auth.userId,organizationId || null,organizationId || null).all();
  return c.json({success:true,credentials:rows.results || []});
});

app.post('/api/developer/credentials', async (c) => {
  try {
    const auth=c.get('auth');
    const body=await c.req.json<{organizationId:string;name:string;environment:'production';scopes?:string[]}>();
    const name=String(body.name || '').trim();
    if(!body.organizationId || name.length<2 || name.length>80 || body.environment !== 'production') return c.json({success:false,error:'Provide a valid key name, organization and environment.'},400);
    const membership=await c.env.DB.prepare("SELECT role FROM memberships WHERE user_id=? AND organization_id=? AND workspace_type='developer' AND status='ACTIVE' AND organization_id IN (SELECT id FROM organizations WHERE status='ACTIVE')").bind(auth.userId,body.organizationId).first<{role:string}>();
    if(!membership || !['owner','developer'].includes(membership.role))return c.json({success:false,error:'Developer owner or developer role is required to create API credentials.'},403);
    const allowed=new Set(['gstins:read','invoices:read']);
    const scopes=[...new Set((body.scopes || ['gstins:read']).filter((scope)=>allowed.has(scope)))];
    if(scopes.length===0)return c.json({success:false,error:'Select at least one supported API scope.'},400);
    const rawKey=`iapfsai_${body.environment}_${createOpaqueToken(32)}`;
    const keyPrefix=rawKey.slice(0,22);
    const id=newId('key'),timestamp=nowIso();
    await c.env.DB.prepare("INSERT INTO api_credentials (id,organization_id,name,key_prefix,key_hash,environment,scopes_json,status,created_by,created_at) VALUES (?,?,?,?,?,?,?,?,?,?)")
      .bind(id,body.organizationId,name,keyPrefix,await sha256(rawKey),body.environment,JSON.stringify(scopes),'ACTIVE',auth.userId,timestamp).run();
    await writeAudit(c.env.DB,{organizationId:body.organizationId,userId:auth.userId,action:'API_CREDENTIAL_CREATED',entityType:'api_credential',entityId:id,metadata:{environment:body.environment,scopes}});
    return c.json({success:true,credential:{id,name,keyPrefix,environment:body.environment,scopes,status:'ACTIVE',createdAt:timestamp},secret:rawKey,message:'Copy this secret now. It is stored as a one-way hash and cannot be retrieved again.'},201);
  } catch(err) {
    return c.json({success:false,error:err instanceof Error?err.message:'Unable to create API credential.'},400);
  }
});

app.delete('/api/developer/credentials/:id', async (c) => {
  const auth=c.get('auth'),id=c.req.param('id');
  const row=await c.env.DB.prepare("SELECT ac.id,ac.organization_id FROM api_credentials ac JOIN memberships m ON m.organization_id=ac.organization_id JOIN organizations active_org ON active_org.id=m.organization_id AND active_org.status='ACTIVE' WHERE ac.id=? AND m.user_id=? AND m.workspace_type='developer' AND m.role IN ('owner','developer') AND m.status='ACTIVE'").bind(id,auth.userId).first<{id:string;organization_id:string}>();
  if(!row)return c.json({success:false,error:'API credential not found.'},404);
  await c.env.DB.prepare("UPDATE api_credentials SET status='REVOKED',revoked_at=? WHERE id=?").bind(nowIso(),id).run();
  await writeAudit(c.env.DB,{organizationId:row.organization_id,userId:auth.userId,action:'API_CREDENTIAL_REVOKED',entityType:'api_credential',entityId:id});
  return c.json({success:true,message:'API credential revoked.'});
});


app.get('/api/developer/logs', async (c) => {
  const auth=c.get('auth'),organizationId=c.req.query('organizationId');
  const rows=await c.env.DB.prepare("SELECT l.* FROM api_request_logs l JOIN memberships m ON m.organization_id=l.organization_id JOIN organizations active_org ON active_org.id=m.organization_id AND active_org.status='ACTIVE' WHERE m.user_id=? AND m.workspace_type='developer' AND m.status='ACTIVE' AND (? IS NULL OR l.organization_id=?) ORDER BY l.created_at DESC LIMIT 500")
    .bind(auth.userId,organizationId || null,organizationId || null).all();
  return c.json({success:true,logs:rows.results || []});
});

app.get('/api/developer/analytics', async (c) => {
  const auth=c.get('auth'),organizationId=c.req.query('organizationId');
  const membership=await c.env.DB.prepare("SELECT id FROM memberships WHERE user_id=? AND organization_id=? AND workspace_type='developer' AND status='ACTIVE' AND organization_id IN (SELECT id FROM organizations WHERE status='ACTIVE')").bind(auth.userId,organizationId || '').first();
  if(!membership)return c.json({success:false,error:'Developer workspace access required.'},403);
  const summary=await c.env.DB.prepare("SELECT COUNT(*) AS total_requests,SUM(CASE WHEN status_code>=400 THEN 1 ELSE 0 END) AS failed_requests,COUNT(DISTINCT l.credential_id) AS active_keys FROM api_request_logs l JOIN api_credentials c ON c.id=l.credential_id AND c.status='ACTIVE' WHERE l.organization_id=?").bind(organizationId).first();
  const daily=await c.env.DB.prepare("SELECT substr(created_at,1,10) AS day,COUNT(*) AS requests,SUM(CASE WHEN status_code>=400 THEN 1 ELSE 0 END) AS errors FROM api_request_logs WHERE organization_id=? AND created_at>=? GROUP BY substr(created_at,1,10) ORDER BY day").bind(organizationId,new Date(Date.now()-30*24*60*60*1000).toISOString()).all();
  return c.json({success:true,summary:summary || {total_requests:0,failed_requests:0,active_keys:0},daily:daily.results || []});
});


app.use('/v1/*', async (c,next) => {
  const rawKey=c.req.header('X-API-Key') || '';
  const credential=rawKey?await c.env.DB.prepare("SELECT ac.id,ac.organization_id FROM api_credentials ac JOIN organizations o ON o.id=ac.organization_id WHERE ac.key_hash=? AND ac.status='ACTIVE' AND ac.environment='production' AND o.status='ACTIVE' LIMIT 1").bind(await sha256(rawKey)).first<{id:string;organization_id:string}>():null;
  const started=Date.now();
  await next();
  if(credential){
    const timestamp=nowIso(),duration=Math.max(0,Date.now()-started);
    try {
      await c.env.DB.batch([
        c.env.DB.prepare('UPDATE api_credentials SET last_used_at=? WHERE id=?').bind(timestamp,credential.id),
        c.env.DB.prepare('INSERT INTO api_request_logs (id,credential_id,organization_id,method,path,status_code,duration_ms,created_at) VALUES (?,?,?,?,?,?,?,?)').bind(newId('req'),credential.id,credential.organization_id,c.req.method,new URL(c.req.url).pathname,c.res.status,duration,timestamp),
      ]);
    } catch { /* API response must not fail because telemetry storage is temporarily unavailable. */ }
  }
});

app.get('/v1/health', (c) => c.json({success:true,status:'available',version:'v1'}));

app.get('/v1/gstins', async (c) => {
  const rawKey=c.req.header('X-API-Key') || '';
  if(!rawKey)return c.json({success:false,error:'X-API-Key header is required.'},401);
  const key=await c.env.DB.prepare("SELECT ac.id,ac.organization_id,ac.scopes_json FROM api_credentials ac JOIN organizations o ON o.id=ac.organization_id WHERE ac.key_hash=? AND ac.status='ACTIVE' AND ac.environment='production' AND o.status='ACTIVE' LIMIT 1").bind(await sha256(rawKey)).first<{id:string;organization_id:string;scopes_json:string}>();
  if(!key)return c.json({success:false,error:'API key is invalid or revoked.'},401);
  const scopes=JSON.parse(key.scopes_json) as string[];
  if(!scopes.includes('gstins:read'))return c.json({success:false,error:'The API key does not have gstins:read scope.'},403);
  const rows=await c.env.DB.prepare("SELECT id,gstin,legal_name,trade_name,state_code,status FROM gst_registrations WHERE organization_id=? ORDER BY created_at DESC").bind(key.organization_id).all();
  return c.json({success:true,data:rows.results || []});
});

app.get('/v1/invoices', async (c) => {
  const rawKey=c.req.header('X-API-Key') || '';
  if(!rawKey)return c.json({success:false,error:'X-API-Key header is required.'},401);
  const key=await c.env.DB.prepare("SELECT ac.id,ac.organization_id,ac.scopes_json FROM api_credentials ac JOIN organizations o ON o.id=ac.organization_id WHERE ac.key_hash=? AND ac.status='ACTIVE' AND ac.environment='production' AND o.status='ACTIVE' LIMIT 1").bind(await sha256(rawKey)).first<{id:string;organization_id:string;scopes_json:string}>();
  if(!key)return c.json({success:false,error:'API key is invalid or revoked.'},401);
  const scopes=JSON.parse(key.scopes_json) as string[];
  if(!scopes.includes('invoices:read'))return c.json({success:false,error:'The API key does not have invoices:read scope.'},403);
  const rows=await c.env.DB.prepare("SELECT id,invoice_number,document_type,invoice_date,buyer_name,status,taxable_value,grand_total FROM invoices WHERE organization_id=? ORDER BY invoice_date DESC LIMIT 500").bind(key.organization_id).all();
  return c.json({success:true,data:rows.results || []});
});


const requireAdmin: MiddlewareHandler<AppEnv> = async (c,next) => {
  const auth=await loadSession(c);
  if(!auth)return c.json({success:false,error:'Authentication required.'},401);
  const membership=await c.env.DB.prepare("SELECT m.role FROM memberships m JOIN organizations o ON o.id=m.organization_id WHERE m.user_id=? AND m.workspace_type='admin' AND m.status='ACTIVE' AND o.status='ACTIVE' LIMIT 1").bind(auth.userId).first<{role:string}>();
  if(!membership || !['super_admin','operations','support','finance'].includes(membership.role))return c.json({success:false,error:'Platform administrator access required.'},403);
  c.set('auth',auth);
  await next();
};

app.use('/api/admin/bootstrap', requireAuth);
app.post('/api/admin/bootstrap', async (c) => {
  const auth=c.get('auth');
  if(!c.env.ADMIN_BOOTSTRAP_TOKEN)return c.json({success:false,error:'Admin bootstrap is disabled. Configure ADMIN_BOOTSTRAP_TOKEN as a Worker secret.'},503);
  const body=await c.req.json<{bootstrapToken:string;organizationName?:string}>();
  if(body.bootstrapToken!==c.env.ADMIN_BOOTSTRAP_TOKEN)return c.json({success:false,error:'Invalid bootstrap token.'},403);
  const existing=await c.env.DB.prepare("SELECT COUNT(*) AS total FROM memberships m JOIN organizations o ON o.id=m.organization_id WHERE m.workspace_type='admin' AND m.role='super_admin' AND m.status='ACTIVE' AND o.status='ACTIVE'").first<{total:number}>();
  if((existing?.total || 0)>0)return c.json({success:false,error:'A platform super administrator has already been bootstrapped.'},409);
  const orgId=newId('org'),membershipId=newId('mem'),timestamp=nowIso();
  const name=String(body.organizationName || 'IAPFSAI Platform Administration').trim();
  await c.env.DB.batch([
    c.env.DB.prepare("INSERT INTO organizations (id,name,legal_name,workspace_type,state_code,plan,status,created_at,updated_at) VALUES (?,?,?,?,?,?,?,?,?)").bind(orgId,name,name,'admin','00','enterprise','ACTIVE',timestamp,timestamp),
    c.env.DB.prepare("INSERT INTO memberships (id,user_id,organization_id,workspace_type,role,status,created_at) VALUES (?,?,?,?,?,?,?)").bind(membershipId,auth.userId,orgId,'admin','super_admin','ACTIVE',timestamp),
    c.env.DB.prepare("INSERT INTO audit_logs (id,organization_id,user_id,action,entity_type,entity_id,created_at) VALUES (?,?,?,?,?,?,?)").bind(newId('aud'),orgId,auth.userId,'ADMIN_BOOTSTRAPPED','organization',orgId,timestamp),
  ]);
  return c.json({success:true,message:'Platform administrator workspace created. Sign in again or refresh your session to load the admin workspace.'},201);
});

app.use('/api/admin/overview', requireAdmin);
app.use('/api/admin/tenants*', requireAdmin);
app.use('/api/admin/users*', requireAdmin);
app.use('/api/admin/audit-logs', requireAdmin);

app.get('/api/admin/overview', async (c) => {
  const [tenants,users,invoices,apiRequests,unverified]=await Promise.all([
    c.env.DB.prepare("SELECT COUNT(*) AS total FROM organizations WHERE status='ACTIVE'").first<{total:number}>(),
    c.env.DB.prepare("SELECT COUNT(*) AS total FROM users WHERE status='ACTIVE'").first<{total:number}>(),
    c.env.DB.prepare("SELECT COUNT(*) AS total FROM invoices").first<{total:number}>(),
    c.env.DB.prepare("SELECT COUNT(*) AS total FROM api_request_logs").first<{total:number}>(),
    c.env.DB.prepare("SELECT COUNT(*) AS total FROM users WHERE email_verified_at IS NULL").first<{total:number}>(),
  ]);
  return c.json({success:true,metrics:{activeTenants:tenants?.total || 0,activeUsers:users?.total || 0,invoices:invoices?.total || 0,apiRequests:apiRequests?.total || 0,pendingEmailVerification:unverified?.total || 0}});
});

app.get('/api/admin/tenants', async (c) => {
  const rows=await c.env.DB.prepare("SELECT o.id,o.name,o.legal_name,o.workspace_type,o.plan,o.status,o.created_at,(SELECT COUNT(*) FROM memberships m WHERE m.organization_id=o.id AND m.status='ACTIVE') AS members,(SELECT COUNT(*) FROM gst_registrations g WHERE g.organization_id=o.id) AS gstins,(SELECT COUNT(*) FROM invoices i WHERE i.organization_id=o.id) AS invoices FROM organizations o ORDER BY o.created_at DESC LIMIT 1000").all();
  return c.json({success:true,tenants:rows.results || []});
});

app.patch('/api/admin/tenants/:id/status', async (c) => {
  const auth=c.get('auth'),id=c.req.param('id');
  const adminRole=await c.env.DB.prepare("SELECT m.role FROM memberships m JOIN organizations o ON o.id=m.organization_id WHERE m.user_id=? AND m.workspace_type='admin' AND m.status='ACTIVE' AND o.status='ACTIVE' LIMIT 1").bind(auth.userId).first<{role:string}>();
  if(!adminRole || !['super_admin','operations'].includes(adminRole.role))return c.json({success:false,error:'Only super administrators and operations administrators can change tenant status.'},403);
  const body=await c.req.json<{status:'ACTIVE'|'SUSPENDED'|'CLOSED'}>();
  if(!['ACTIVE','SUSPENDED','CLOSED'].includes(body.status))return c.json({success:false,error:'Invalid tenant status.'},400);
  const target=await c.env.DB.prepare('SELECT workspace_type FROM organizations WHERE id=?').bind(id).first<{workspace_type:string}>();
  if(!target)return c.json({success:false,error:'Tenant not found.'},404);
  if(target.workspace_type==='admin')return c.json({success:false,error:'The platform administrator workspace cannot be suspended from tenant management.'},403);
  const result=await c.env.DB.prepare("UPDATE organizations SET status=?,updated_at=? WHERE id=?").bind(body.status,nowIso(),id).run();
  if(!result.meta.changes)return c.json({success:false,error:'Tenant not found.'},404);
  await writeAudit(c.env.DB,{userId:auth.userId,action:'TENANT_STATUS_CHANGED',entityType:'organization',entityId:id,metadata:{status:body.status}});
  return c.json({success:true,message:'Tenant status updated.'});
});

app.get('/api/admin/users', async (c) => {
  const rows=await c.env.DB.prepare("SELECT u.id,u.email,u.full_name,u.mobile,u.status,u.email_verified_at,u.created_at,(SELECT COUNT(*) FROM memberships m JOIN organizations o ON o.id=m.organization_id WHERE m.user_id=u.id AND m.status='ACTIVE' AND o.status='ACTIVE') AS workspaces FROM users u ORDER BY u.created_at DESC LIMIT 1000").all();
  return c.json({success:true,users:rows.results || []});
});

app.patch('/api/admin/users/:id/status', async (c) => {
  const auth=c.get('auth'),id=c.req.param('id');
  const membership=await c.env.DB.prepare("SELECT m.role FROM memberships m JOIN organizations o ON o.id=m.organization_id WHERE m.user_id=? AND m.workspace_type='admin' AND m.status='ACTIVE' AND o.status='ACTIVE' LIMIT 1").bind(auth.userId).first<{role:string}>();
  if(membership?.role!=='super_admin')return c.json({success:false,error:'Only a super administrator can change user status.'},403);
  if(id===auth.userId)return c.json({success:false,error:'You cannot suspend your own active administrator account.'},400);
  const targetAdmin=await c.env.DB.prepare("SELECT id FROM memberships WHERE user_id=? AND workspace_type='admin' AND role='super_admin' AND status='ACTIVE'").bind(id).first();
  if(targetAdmin)return c.json({success:false,error:'A platform super administrator cannot be suspended through user management.'},403);
  const body=await c.req.json<{status:'ACTIVE'|'SUSPENDED'}>();
  if(!['ACTIVE','SUSPENDED'].includes(body.status))return c.json({success:false,error:'Invalid user status.'},400);
  const result=await c.env.DB.prepare('UPDATE users SET status=?,updated_at=? WHERE id=?').bind(body.status,nowIso(),id).run();
  if(!result.meta.changes)return c.json({success:false,error:'User not found.'},404);
  if(body.status==='SUSPENDED')await c.env.DB.prepare('DELETE FROM sessions WHERE user_id=?').bind(id).run();
  await writeAudit(c.env.DB,{userId:auth.userId,action:'USER_STATUS_CHANGED',entityType:'user',entityId:id,metadata:{status:body.status}});
  return c.json({success:true,message:'User status updated.'});
});

app.get('/api/admin/audit-logs', async (c) => {
  const rows=await c.env.DB.prepare('SELECT * FROM audit_logs ORDER BY created_at DESC LIMIT 500').all();
  return c.json({success:true,logs:rows.results || []});
});


app.use('/api/business/*', requireAuth);

app.get('/api/business/overview', async (c) => {
  const auth=c.get('auth'),organizationId=c.req.query('organizationId');
  const access=await c.env.DB.prepare("SELECT id FROM memberships WHERE user_id=? AND organization_id=? AND workspace_type='business' AND status='ACTIVE' AND role IN ('owner','admin','accountant') AND organization_id IN (SELECT id FROM organizations WHERE status='ACTIVE')").bind(auth.userId,organizationId || '').first();
  if(!access)return c.json({success:false,error:'Business workspace access required.'},403);
  const [invoiceCount,draftCount,issuedCount,gstinCount,ewayCount,totalValue,recent]=await Promise.all([
    c.env.DB.prepare('SELECT COUNT(*) AS total FROM invoices WHERE organization_id=?').bind(organizationId).first<{total:number}>(),
    c.env.DB.prepare("SELECT COUNT(*) AS total FROM invoices WHERE organization_id=? AND status='DRAFT'").bind(organizationId).first<{total:number}>(),
    c.env.DB.prepare("SELECT COUNT(*) AS total FROM invoices WHERE organization_id=? AND status='ISSUED'").bind(organizationId).first<{total:number}>(),
    c.env.DB.prepare('SELECT COUNT(*) AS total FROM gst_registrations WHERE organization_id=?').bind(organizationId).first<{total:number}>(),
    c.env.DB.prepare('SELECT COUNT(*) AS total FROM eway_bills WHERE organization_id=?').bind(organizationId).first<{total:number}>(),
    c.env.DB.prepare('SELECT COALESCE(SUM(grand_total),0) AS total FROM invoices WHERE organization_id=?').bind(organizationId).first<{total:number}>(),
    c.env.DB.prepare('SELECT id,invoice_number,invoice_date,buyer_name,status,grand_total FROM invoices WHERE organization_id=? ORDER BY created_at DESC LIMIT 8').bind(organizationId).all(),
  ]);
  return c.json({success:true,metrics:{invoiceCount:invoiceCount?.total || 0,draftCount:draftCount?.total || 0,issuedCount:issuedCount?.total || 0,gstinCount:gstinCount?.total || 0,ewayBillCount:ewayCount?.total || 0,totalInvoiceValue:totalValue?.total || 0},recentInvoices:recent.results || []});
});

app.get('/api/business/reports/summary', async (c) => {
  const auth=c.get('auth'),organizationId=c.req.query('organizationId');
  const from=c.req.query('from') || '2000-01-01',to=c.req.query('to') || '2999-12-31';
  if(!/^\d{4}-\d{2}-\d{2}$/.test(from) || !/^\d{4}-\d{2}-\d{2}$/.test(to))return c.json({success:false,error:'Use ISO dates for the report range.'},400);
  const access=await c.env.DB.prepare("SELECT id FROM memberships WHERE user_id=? AND organization_id=? AND workspace_type='business' AND status='ACTIVE' AND role IN ('owner','admin','accountant') AND organization_id IN (SELECT id FROM organizations WHERE status='ACTIVE')").bind(auth.userId,organizationId || '').first();
  if(!access)return c.json({success:false,error:'Business workspace access required.'},403);
  const summary=await c.env.DB.prepare("SELECT COUNT(*) AS invoice_count,COALESCE(SUM(taxable_value),0) AS taxable_value,COALESCE(SUM(cgst),0) AS cgst,COALESCE(SUM(sgst),0) AS sgst,COALESCE(SUM(igst),0) AS igst,COALESCE(SUM(cess),0) AS cess,COALESCE(SUM(grand_total),0) AS grand_total FROM invoices WHERE organization_id=? AND invoice_date BETWEEN ? AND ? AND status='ISSUED'").bind(organizationId,from,to).first();
  const monthly=await c.env.DB.prepare("SELECT substr(invoice_date,1,7) AS month,COUNT(*) AS invoice_count,COALESCE(SUM(taxable_value),0) AS taxable_value,COALESCE(SUM(grand_total),0) AS grand_total FROM invoices WHERE organization_id=? AND invoice_date BETWEEN ? AND ? AND status='ISSUED' GROUP BY substr(invoice_date,1,7) ORDER BY month").bind(organizationId,from,to).all();
  return c.json({success:true,period:{from,to},summary:summary || {},monthly:monthly.results || []});
});


app.use('/api/returns/drafts*', requireAuth);

app.post('/api/returns/drafts', async (c) => {
  try {
    const auth=c.get('auth');
    const body=await c.req.json<{organizationId:string;gstRegistrationId:string;returnType:'GSTR1'|'GSTR3B';returnPeriod:string;accountantClientId?:string}>();
    if(!body.organizationId || !body.gstRegistrationId || !['GSTR1','GSTR3B'].includes(body.returnType) || !/^\d{6}$/.test(body.returnPeriod || '') || Number(body.returnPeriod.slice(4,6))<1 || Number(body.returnPeriod.slice(4,6))>12) {
      return c.json({success:false,error:'Select a GSTIN, return type and valid YYYYMM return period.'},400);
    }
    let allowed=false;
    if(body.accountantClientId) {
      const delegation=await c.env.DB.prepare("SELECT ac.id FROM accountant_clients ac JOIN memberships m ON m.organization_id=ac.accountant_organization_id JOIN organizations active_org ON active_org.id=m.organization_id AND active_org.status='ACTIVE' WHERE ac.id=? AND ac.client_organization_id=? AND ac.status='ACTIVE' AND ac.client_organization_id IN (SELECT id FROM organizations WHERE status='ACTIVE') AND m.user_id=? AND m.workspace_type='accountant' AND m.role IN ('owner','principal','senior_associate','associate') AND m.status='ACTIVE'").bind(body.accountantClientId,body.organizationId,auth.userId).first();
      allowed=Boolean(delegation);
    } else {
      const ownAccess=await c.env.DB.prepare("SELECT id FROM memberships WHERE user_id=? AND organization_id=? AND status='ACTIVE' AND workspace_type='business' AND role IN ('owner','admin','accountant') AND organization_id IN (SELECT id FROM organizations WHERE status='ACTIVE')").bind(auth.userId,body.organizationId).first();
      allowed=Boolean(ownAccess);
    }
    if(!allowed)return c.json({success:false,error:'You do not have the required business role or accepted accountant delegation for this organization.'},403);
    const gstin=await c.env.DB.prepare('SELECT id,gstin,state_code FROM gst_registrations WHERE id=? AND organization_id=?').bind(body.gstRegistrationId,body.organizationId).first<{id:string;gstin:string;state_code:string}>();
    if(!gstin)return c.json({success:false,error:'GSTIN registration not found in the selected organization.'},404);
    const year=Number(body.returnPeriod.slice(0,4)),month=Number(body.returnPeriod.slice(4,6));
    const from=`${year}-${String(month).padStart(2,'0')}-01`;
    const to=new Date(Date.UTC(year,month,0)).toISOString().slice(0,10);
    const rows=await c.env.DB.prepare(
      "SELECT i.id,i.invoice_number,i.invoice_date,i.document_type,i.place_of_supply,i.buyer_gstin,i.buyer_name,i.reverse_charge,i.taxable_value,i.cgst,i.sgst,i.igst,i.cess,i.grand_total,ii.line_number,ii.description,ii.hsn_sac,ii.quantity,ii.unit,ii.taxable_value AS item_taxable,ii.gst_rate,ii.cgst AS item_cgst,ii.sgst AS item_sgst,ii.igst AS item_igst,ii.cess AS item_cess,ii.line_total FROM invoices i LEFT JOIN invoice_items ii ON ii.invoice_id=i.id WHERE i.organization_id=? AND i.gst_registration_id=? AND i.invoice_date BETWEEN ? AND ? AND i.status IN ('ISSUED','IRN_PENDING','IRN_GENERATED') ORDER BY i.invoice_date,i.invoice_number,ii.line_number"
    ).bind(body.organizationId,body.gstRegistrationId,from,to).all<Record<string,unknown>>();
    const invoiceMap=new Map<string,{header:Record<string,unknown>;items:Record<string,unknown>[] }>();
    for(const row of rows.results || []) {
      const id=String(row.id);
      if(!invoiceMap.has(id))invoiceMap.set(id,{header:row,items:[]});
      if(row.line_number!==null && row.line_number!==undefined)invoiceMap.get(id)!.items.push(row);
    }
    const invoices=[...invoiceMap.values()];
    const totals=invoices.reduce((acc,item)=>({taxable:acc.taxable+Number(item.header.taxable_value||0),cgst:acc.cgst+Number(item.header.cgst||0),sgst:acc.sgst+Number(item.header.sgst||0),igst:acc.igst+Number(item.header.igst||0),cess:acc.cess+Number(item.header.cess||0),grand:acc.grand+Number(item.header.grand_total||0)}),{taxable:0,cgst:0,sgst:0,igst:0,cess:0,grand:0});
    const round=(n:number)=>Math.round((n+Number.EPSILON)*100)/100;
    const registeredRecipients=new Map<string,{gstin:string;invoices:Record<string,unknown>[]}>(),unregisteredMap=new Map<string,{placeOfSupply:string;rate:number;taxableValue:number;cgst:number;sgst:number;igst:number;cess:number}>(),b2clInvoices:Record<string,unknown>[]=[],hsnMap=new Map<string,{recipientType:'B2B'|'B2C';hsnSac:string;description:string;unit:string;rate:number;quantity:number;taxableValue:number;cgst:number;sgst:number;igst:number;cess:number}>();
    const formatDate=(value:string)=>{const [year,month,day]=value.split('-');return day+'-'+month+'-'+year};
    for(const entry of invoices) {
      const h=entry.header;
      const lineItems=entry.items.map((item)=>({
        lineNumber:Number(item.line_number),description:String(item.description),hsnSac:String(item.hsn_sac),quantity:Number(item.quantity||0),unit:String(item.unit),gstRate:Number(item.gst_rate||0),taxableValue:round(Number(item.item_taxable||0)),cgst:round(Number(item.item_cgst||0)),sgst:round(Number(item.item_sgst||0)),igst:round(Number(item.item_igst||0)),cess:round(Number(item.item_cess||0)),lineTotal:round(Number(item.line_total||0))
      }));
      const invoiceSummary={invoiceNumber:String(h.invoice_number),invoiceDate:formatDate(String(h.invoice_date)),placeOfSupply:String(h.place_of_supply),invoiceValue:round(Number(h.grand_total||0)),taxableValue:round(Number(h.taxable_value||0)),cgst:round(Number(h.cgst||0)),sgst:round(Number(h.sgst||0)),igst:round(Number(h.igst||0)),cess:round(Number(h.cess||0)),items:lineItems};
      if(h.buyer_gstin) {
        const recipient=String(h.buyer_gstin),existing=registeredRecipients.get(recipient)||{gstin:recipient,invoices:[]};
        existing.invoices.push(invoiceSummary);registeredRecipients.set(recipient,existing);
      } else {
        const b2clThreshold=body.returnPeriod>='202408'?100000:250000;
        if(isB2CLInvoice({returnPeriod:body.returnPeriod,supplierStateCode:gstin.state_code,placeOfSupply:String(h.place_of_supply),invoiceValue:Number(h.grand_total||0)})) {
          b2clInvoices.push({...invoiceSummary,returnCategory:'B2CL',thresholdApplied:b2clThreshold});
        } else {
          for(const item of entry.items) {
            const key=String(h.place_of_supply)+'|'+Number(item.gst_rate||0),current=unregisteredMap.get(key)||{placeOfSupply:String(h.place_of_supply),rate:Number(item.gst_rate||0),taxableValue:0,cgst:0,sgst:0,igst:0,cess:0};
            current.taxableValue+=Number(item.item_taxable||0);current.cgst+=Number(item.item_cgst||0);current.sgst+=Number(item.item_sgst||0);current.igst+=Number(item.item_igst||0);current.cess+=Number(item.item_cess||0);unregisteredMap.set(key,current);
          }
        }
      }
      for(const item of entry.items) {
        const code=String(item.hsn_sac),rate=Number(item.gst_rate||0),recipientType=h.buyer_gstin?'B2B':'B2C',key=recipientType+'|'+code+'|'+rate+'|'+String(item.unit);
        const current=hsnMap.get(key)||{recipientType,hsnSac:code,description:String(item.description),unit:String(item.unit),rate,quantity:0,taxableValue:0,cgst:0,sgst:0,igst:0,cess:0};
        current.quantity+=Number(item.quantity||0);current.taxableValue+=Number(item.item_taxable||0);current.cgst+=Number(item.item_cgst||0);current.sgst+=Number(item.item_sgst||0);current.igst+=Number(item.item_igst||0);current.cess+=Number(item.item_cess||0);hsnMap.set(key,current);
      }
    }
    const taxSummary={taxableValue:round(totals.taxable),cgst:round(totals.cgst),sgst:round(totals.sgst),igst:round(totals.igst),cess:round(totals.cess),totalTax:round(totals.cgst+totals.sgst+totals.igst+totals.cess),invoiceValue:round(totals.grand)};
    const source={invoiceCount:invoices.length,periodStart:from,periodEnd:to,selection:'Issued local invoice records only'};
    const limitations=['This is an internal preparation summary, not an official GSTN offline-tool JSON or filing payload.','No GSTN, IRP or GSP submission has been made.','HSN/SAC validity, statutory tax-rate applicability, exemptions, special place-of-supply rules and return-table thresholds have not been independently verified.','Purchase register, GSTR-2B, input tax credit, reverse charge, credit/debit notes, exports, advances and amendments are not included.','Review and reconcile all source invoices with applicable GST law and the official portal before filing.'];
    const salesRegister={registeredRecipients:[...registeredRecipients.values()],b2cLargeInvoices:b2clInvoices,unregisteredSupplies:[...unregisteredMap.values()].map(item=>({...item,taxableValue:round(item.taxableValue),cgst:round(item.cgst),sgst:round(item.sgst),igst:round(item.igst),cess:round(item.cess)})),hsnSummary:[...hsnMap.values()].map(item=>({...item,quantity:round(item.quantity),taxableValue:round(item.taxableValue),cgst:round(item.cgst),sgst:round(item.sgst),igst:round(item.igst),cess:round(item.cess)}))};
    const payload=body.returnType==='GSTR1'
      ? {schemaVersion:'iapfsai.gst-return-preparation.v1',returnType:'GSTR1',gstin:gstin.gstin,returnPeriod:body.returnPeriod,source,salesRegister,taxSummary,limitations,draftOnly:true}
      : {schemaVersion:'iapfsai.gst-return-preparation.v1',returnType:'GSTR3B',gstin:gstin.gstin,returnPeriod:body.returnPeriod,source,outwardTaxSummary:taxSummary,limitations,draftOnly:true};
    const id=newId('ret'),timestamp=nowIso(),payloadJson=JSON.stringify(payload);
    const existingDraft=await c.env.DB.prepare('SELECT id,status FROM return_drafts WHERE organization_id=? AND gst_registration_id=? AND return_type=? AND return_period=?').bind(body.organizationId,body.gstRegistrationId,body.returnType,body.returnPeriod).first<{id:string;status:string}>();
    if(existingDraft && existingDraft.status!=='DRAFT')return c.json({success:false,error:'A non-draft return already exists for this GSTIN and period. It cannot be overwritten.'},409);
    await c.env.DB.prepare("INSERT INTO return_drafts (id,organization_id,gst_registration_id,accountant_client_id,return_type,return_period,status,source_invoice_count,taxable_value,cgst,sgst,igst,cess,payload_json,created_by,created_at,updated_at) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?) ON CONFLICT(organization_id,gst_registration_id,return_type,return_period) DO UPDATE SET accountant_client_id=excluded.accountant_client_id,source_invoice_count=excluded.source_invoice_count,taxable_value=excluded.taxable_value,cgst=excluded.cgst,sgst=excluded.sgst,igst=excluded.igst,cess=excluded.cess,payload_json=excluded.payload_json,created_by=excluded.created_by,updated_at=excluded.updated_at WHERE return_drafts.status='DRAFT'")
      .bind(id,body.organizationId,body.gstRegistrationId,body.accountantClientId || null,body.returnType,body.returnPeriod,'DRAFT',invoices.length,round(totals.taxable),round(totals.cgst),round(totals.sgst),round(totals.igst),round(totals.cess),payloadJson,auth.userId,timestamp,timestamp).run();
    const saved=await c.env.DB.prepare("SELECT id,status,source_invoice_count,taxable_value,cgst,sgst,igst,cess,payload_json,created_at,updated_at FROM return_drafts WHERE organization_id=? AND gst_registration_id=? AND return_type=? AND return_period=?").bind(body.organizationId,body.gstRegistrationId,body.returnType,body.returnPeriod).first();
    await writeAudit(c.env.DB,{organizationId:body.organizationId,userId:auth.userId,action:'GST_RETURN_DRAFT_GENERATED',entityType:'return_draft',entityId:String(saved?.id),metadata:{returnType:body.returnType,returnPeriod:body.returnPeriod,sourceInvoices:invoices.length}});
    return c.json({success:true,draft:saved,message:'Draft prepared from issued invoice records. It is not a GSTN filing payload and must be reconciled and reviewed before use.'},201);
  } catch(err) {
    return c.json({success:false,error:err instanceof Error?err.message:'Unable to prepare GST return draft.'},400);
  }
});


app.get('/api/accountant/clients/:id/gstins', async (c) => {
  const auth=c.get('auth'),id=c.req.param('id');
  const client=await c.env.DB.prepare("SELECT ac.client_organization_id FROM accountant_clients ac JOIN memberships m ON m.organization_id=ac.accountant_organization_id JOIN organizations active_org ON active_org.id=m.organization_id AND active_org.status='ACTIVE' WHERE ac.id=? AND ac.status='ACTIVE' AND ac.client_organization_id IS NOT NULL AND ac.client_organization_id IN (SELECT id FROM organizations WHERE status='ACTIVE') AND m.user_id=? AND m.workspace_type='accountant' AND m.status='ACTIVE'").bind(id,auth.userId).first<{client_organization_id:string}>();
  if(!client)return c.json({success:false,error:'No accepted client delegation exists for this client.'},403);
  const rows=await c.env.DB.prepare('SELECT id,gstin,legal_name,trade_name,state_code,status FROM gst_registrations WHERE organization_id=? ORDER BY gstin').bind(client.client_organization_id).all();
  return c.json({success:true,gstins:rows.results||[],organizationId:client.client_organization_id});
});

app.get('/api/accountant/clients/:id/invoices', async (c) => {
  const auth=c.get('auth'),id=c.req.param('id');
  const client=await c.env.DB.prepare("SELECT ac.client_organization_id FROM accountant_clients ac JOIN memberships m ON m.organization_id=ac.accountant_organization_id JOIN organizations active_org ON active_org.id=m.organization_id AND active_org.status='ACTIVE' WHERE ac.id=? AND ac.status='ACTIVE' AND ac.client_organization_id IS NOT NULL AND ac.client_organization_id IN (SELECT id FROM organizations WHERE status='ACTIVE') AND m.user_id=? AND m.workspace_type='accountant' AND m.status='ACTIVE'").bind(id,auth.userId).first<{client_organization_id:string}>();
  if(!client)return c.json({success:false,error:'No accepted client delegation exists for this client.'},403);
  const rows=await c.env.DB.prepare("SELECT id,invoice_number,invoice_date,buyer_name,buyer_gstin,status,taxable_value,grand_total FROM invoices WHERE organization_id=? ORDER BY invoice_date DESC LIMIT 500").bind(client.client_organization_id).all();
  return c.json({success:true,invoices:rows.results||[],organizationId:client.client_organization_id});
});

app.get('/api/returns/drafts', async (c) => {
  const auth=c.get('auth'),organizationId=c.req.query('organizationId'),period=c.req.query('returnPeriod'),accountantClientId=c.req.query('accountantClientId');
  if(!organizationId)return c.json({success:false,error:'organizationId is required.'},400);
  let allowed=false;
  if(accountantClientId){const link=await c.env.DB.prepare("SELECT ac.id FROM accountant_clients ac JOIN memberships m ON m.organization_id=ac.accountant_organization_id JOIN organizations active_org ON active_org.id=m.organization_id AND active_org.status='ACTIVE' WHERE ac.id=? AND ac.client_organization_id=? AND ac.status='ACTIVE' AND ac.client_organization_id IN (SELECT id FROM organizations WHERE status='ACTIVE') AND m.user_id=? AND m.workspace_type='accountant' AND m.role IN ('owner','principal','senior_associate','associate') AND m.status='ACTIVE'").bind(accountantClientId,organizationId,auth.userId).first();allowed=Boolean(link)}
  else {const own=await c.env.DB.prepare("SELECT id FROM memberships WHERE user_id=? AND organization_id=? AND status='ACTIVE' AND workspace_type='business' AND role IN ('owner','admin','accountant') AND organization_id IN (SELECT id FROM organizations WHERE status='ACTIVE')").bind(auth.userId,organizationId).first();allowed=Boolean(own)}
  if(!allowed)return c.json({success:false,error:'Organization access required.'},403);
  const rows=await c.env.DB.prepare("SELECT rd.*,g.gstin FROM return_drafts rd JOIN gst_registrations g ON g.id=rd.gst_registration_id WHERE rd.organization_id=? AND (? IS NULL OR rd.return_period=?) AND (? IS NULL OR rd.accountant_client_id=?) ORDER BY rd.return_period DESC,rd.created_at DESC").bind(organizationId,period||null,period||null,accountantClientId||null,accountantClientId||null).all();
  return c.json({success:true,drafts:rows.results||[]});
});

app.post('/api/returns/drafts/:id/submit', async (c) => {
  const auth=c.get('auth'),id=c.req.param('id');
  const row=await c.env.DB.prepare("SELECT rd.id,rd.organization_id,rd.accountant_client_id FROM return_drafts rd WHERE rd.id=?").bind(id).first<{id:string;organization_id:string;accountant_client_id:string|null}>();
  if(!row)return c.json({success:false,error:'Return draft not found.'},404);
  let allowed=false;
  if(row.accountant_client_id){const link=await c.env.DB.prepare("SELECT ac.id FROM accountant_clients ac JOIN memberships m ON m.organization_id=ac.accountant_organization_id JOIN organizations active_org ON active_org.id=m.organization_id AND active_org.status='ACTIVE' WHERE ac.id=? AND ac.client_organization_id=? AND ac.status='ACTIVE' AND ac.client_organization_id IN (SELECT id FROM organizations WHERE status='ACTIVE') AND m.user_id=? AND m.workspace_type='accountant' AND m.role IN ('owner','principal','senior_associate','associate') AND m.status='ACTIVE'").bind(row.accountant_client_id,row.organization_id,auth.userId).first();allowed=Boolean(link)}
  else {const own=await c.env.DB.prepare("SELECT id FROM memberships WHERE organization_id=? AND user_id=? AND status='ACTIVE' AND workspace_type='business' AND role IN ('owner','admin','accountant') AND organization_id IN (SELECT id FROM organizations WHERE status='ACTIVE')").bind(row.organization_id,auth.userId).first();allowed=Boolean(own)}
  if(!allowed)return c.json({success:false,error:'Return draft not found.'},404);
  return c.json({success:false,code:'GSTN_FILING_NOT_CONFIGURED',error:'GSTN/GSP filing integration is not implemented. This draft has not been submitted and remains unchanged.'},503);
});

app.get('/api/integrations/status', (c) => c.json({
  success:true,
  integrations:{
    transactionalEmail:{configured:Boolean(c.env.RESEND_API_KEY && c.env.EMAIL_FROM),provider:'Resend'},
    gstGateway:{configured:false,status:'NOT_IMPLEMENTED',message:'A provider adapter has not been implemented. Credentials alone do not enable GST gateway operations.'},
    irp:{configured:false,status:'NOT_CONNECTED',message:'No live IRP adapter is installed in this repository.'},
    ewayBill:{configured:false,status:'NOT_CONNECTED',message:'No live NIC E-Way Bill adapter is installed in this repository.'},
    gstinVerification:{configured:false,status:'NOT_CONNECTED',message:'GSTIN records remain unverified until an approved GSTN/GSP lookup adapter is configured.'},
  }
}));

export default app;
