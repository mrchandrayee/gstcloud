import { Hono } from 'hono';
import { cors } from 'hono/cors';
import { drizzle } from 'drizzle-orm/d1';
import * as schema from './db/schema';
import { parseBankStatement } from './services/bankParser';
import { generateGstr1Json, generateGstr3bSummary } from './services/gstEngine';

export type Env = {
  DB: D1Database;
  GST_VAULT: R2Bucket;
  ENVIRONMENT: string;
  APP_NAME: string;
  ALLOWED_ORIGINS?: string;
};

const app = new Hono<{ Bindings: Env }>();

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
  allowHeaders: ['Content-Type', 'Authorization', 'X-Requested-With', 'Accept'],
  exposeHeaders: ['Content-Length', 'X-Kuma-Revision'],
  maxAge: 86400,
  credentials: true,
}));

// Health Check
app.get('/api/health', (c) => {
  return c.json({
    status: 'healthy',
    engine: 'Hono on Cloudflare Edge',
    app: c.env.APP_NAME || 'IAPFSAI GST Core',
    environment: c.env.ENVIRONMENT || 'production',
    timestamp: new Date().toISOString(),
  });
});

// Bank Statement Analyze Endpoint (Receives raw CSV content or uploaded text)
app.post('/api/bank-parser/analyze', async (c) => {
  try {
    const body = await c.req.json<{
      csvContent: string;
      gstin?: string;
      returnPeriod?: string;
      effectiveFromDate?: string; // e.g. "17/11/2026"
    }>();

    if (!body.csvContent || typeof body.csvContent !== 'string') {
      return c.json({ error: 'csvContent string is required' }, 400);
    }

    const gstin = body.gstin || '29AAICI2992L1ZU';
    const stateCode = gstin.slice(0, 2) || '29';
    const parsed = parseBankStatement(body.csvContent, stateCode);

    // If an effectiveFromDate is provided (e.g. GST registration started on 17/11/2026)
    // Filter transactions to calculate post-registration GST metrics
    let postEffectiveParsed = parsed;
    if (body.effectiveFromDate) {
      const effParts = body.effectiveFromDate.split(/[/-]/).map(Number);
      // Assume dd/mm/yyyy
      const effDay = effParts[0];
      const effMonth = effParts[1];
      const effYear = effParts[2] < 100 ? 2000 + effParts[2] : effParts[2];
      const effTime = new Date(effYear, effMonth - 1, effDay).getTime();

      const activeTransactions = parsed.transactions.filter(t => {
        const tParts = t.date.split(/[/-]/).map(Number);
        if (tParts.length >= 3) {
          const tDay = tParts[0];
          const tMonth = tParts[1];
          const tYear = tParts[2] < 100 ? 2000 + tParts[2] : tParts[2];
          const tTime = new Date(tYear, tMonth - 1, tDay).getTime();
          return tTime >= effTime;
        }
        return true;
      });

      // Recalculate summary for active period
      let activeCredits = 0;
      let activeDebits = 0;
      let activeB2C = 0;
      let activeB2B = 0;
      let activeOutputTax = 0;
      let activeItc = 0;

      for (const t of activeTransactions) {
        if (t.type === 'CR') activeCredits += t.amount;
        else activeDebits += t.amount;

        if (t.category === 'SALES_B2C') {
          activeB2C += t.taxableValue;
          activeOutputTax += (t.cgst + t.sgst + t.igst);
        } else if (t.category === 'SALES_B2B') {
          activeB2B += t.taxableValue;
          activeOutputTax += (t.cgst + t.sgst + t.igst);
        } else if (t.category === 'EXPENSE_ITC' && t.itcEligible) {
          activeItc += (t.cgst + t.sgst + t.igst);
        }
      }

      postEffectiveParsed = {
        ...parsed,
        transactions: activeTransactions,
        summary: {
          ...parsed.summary,
          totalCredits: Math.round(activeCredits * 100) / 100,
          totalDebits: Math.round(activeDebits * 100) / 100,
          salesTurnoverB2C: Math.round(activeB2C * 100) / 100,
          salesTurnoverB2B: Math.round(activeB2B * 100) / 100,
          taxableTurnover: Math.round((activeB2C + activeB2B) * 100) / 100,
          outputGst: {
            ...parsed.summary.outputGst,
            total: Math.round(activeOutputTax * 100) / 100,
          },
          inputGstClaimable: {
            ...parsed.summary.inputGstClaimable,
            total: Math.round(activeItc * 100) / 100,
          },
          netTaxPayable: Math.max(0, Math.round((activeOutputTax - activeItc) * 100) / 100),
          isNil: (activeB2C + activeB2B) === 0,
        },
      };
    }

    const gstr1Json = generateGstr1Json(postEffectiveParsed, gstin, body.returnPeriod || '112026');
    const gstr3bSummary = generateGstr3bSummary(postEffectiveParsed, gstin, body.returnPeriod || '112026');

    return c.json({
      success: true,
      analysisMode: 'ESTIMATE_ONLY',
      filingReady: false,
      warnings: [
        'A bank statement is not a substitute for sales invoices, purchase invoices, GSTIN-wise details, HSN/SAC, place of supply or tax-rate evidence.',
        'Transaction categories and tax amounts are heuristic estimates and must be reviewed and corrected against source documents before accounting or return preparation.',
        'The generated GSTR-1 structure is a draft illustration only. It is not an official GSTN filing payload and must not be uploaded as a return.',
        'Input tax credit cannot be established from a bank debit alone. Verify a valid tax invoice, business use, eligibility, receipt and GSTR-2B before claiming ITC.',
      ],
      fullStatement: parsed,
      activePeriodStatement: postEffectiveParsed,
      gstr1Payload: gstr1Json,
      gstr3bSummary,
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Failed to analyze statement';
    return c.json({ success: false, error: message }, 500);
  }
});

// Generate Official GSTR-1 JSON Payload
app.post('/api/returns/generate-gstr1', async (c) => {
  try {
    const body = await c.req.json();
    const gstr1 = generateGstr1Json(body.parseResult, body.gstin, body.returnPeriod, body.hsnCode, body.hsnDesc);
    return c.json({ success: true, payload: gstr1 });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Error generating GSTR-1 payload';
    return c.json({ success: false, error: message }, 500);
  }
});

// Save Statement & Transactions to D1 Database
app.post('/api/statements/save', async (c) => {
  try {
    if (!c.env.DB) {
      return c.json({ error: 'D1 Database binding DB not configured' }, 500);
    }
    const db = drizzle(c.env.DB, { schema });
    const body = await c.req.json<{
      gstin: string;
      legalName: string;
      bankName: string;
      accountNumber: string;
      periodFrom: string;
      periodTo: string;
      totalCredits: number;
      totalDebits: number;
      closingBalance: number;
      transactions: Array<{
        date: string;
        particulars: string;
        chqNo?: string;
        type: string;
        amount: number;
        balance?: number;
        category: string;
        taxRate?: number;
        itcEligible?: boolean;
        taxableValue?: number;
        igst?: number;
        cgst?: number;
        sgst?: number;
      }>;
    }>();

    const clientId = `CLI-${body.gstin}`;
    const now = new Date().toISOString();

    // Upsert client
    await db.insert(schema.clients).values({
      id: clientId,
      gstin: body.gstin,
      legalName: body.legalName,
      stateCode: body.gstin.slice(0, 2) || '29',
      createdAt: now,
      updatedAt: now,
    }).onConflictDoNothing();

    // Insert Bank Statement
    const statementId = `STMT-${Date.now()}`;
    await db.insert(schema.bankStatements).values({
      id: statementId,
      clientId,
      bankName: body.bankName,
      accountNumber: body.accountNumber,
      periodFrom: body.periodFrom,
      periodTo: body.periodTo,
      totalCredits: body.totalCredits,
      totalDebits: body.totalDebits,
      closingBalance: body.closingBalance,
      status: 'PARSED',
      createdAt: now,
    });

    // Insert transactions batch
    if (body.transactions && body.transactions.length > 0) {
      const txRows = body.transactions.slice(0, 200).map((t, idx) => ({
        id: `TX-${statementId}-${idx + 1}`,
        statementId,
        date: t.date,
        particulars: t.particulars,
        chqNo: t.chqNo,
        type: t.type,
        amount: t.amount,
        balance: t.balance,
        category: t.category,
        taxRate: t.taxRate ?? 18,
        itcEligible: t.itcEligible ? 1 : 0,
        taxableValue: t.taxableValue ?? 0,
        igst: t.igst ?? 0,
        cgst: t.cgst ?? 0,
        sgst: t.sgst ?? 0,
      }));

      await db.insert(schema.transactions).values(txRows);
    }

    return c.json({
      success: true,
      message: 'Statement and transactions persisted to D1',
      statementId,
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Database error';
    return c.json({ success: false, error: message }, 500);
  }
});

export default app;
