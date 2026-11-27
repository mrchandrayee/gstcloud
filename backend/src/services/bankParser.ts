export interface ParsedTransaction {
  id: string;
  date: string;
  particulars: string;
  chqNo?: string;
  type: 'CR' | 'DR';
  amount: number;
  balance?: number;
  category: 'SALES_B2C' | 'SALES_B2B' | 'EXPENSE_ITC' | 'EXPENSE_NO_ITC' | 'SALARY' | 'INTERNAL_TRANSFER' | 'TAX_PAYMENT' | 'REFUND' | 'OTHER';
  taxRate: number; // usually 18 for services
  itcEligible: boolean;
  taxableValue: number;
  igst: number;
  cgst: number;
  sgst: number;
  notes?: string;
}

export interface StatementMetadata {
  bankName: string;
  accountNumber?: string;
  accountName?: string;
  periodFrom?: string;
  periodTo?: string;
  totalCredits: number;
  totalDebits: number;
  closingBalance?: number;
}

export interface ParseResult {
  metadata: StatementMetadata;
  transactions: ParsedTransaction[];
  summary: {
    totalCredits: number;
    totalDebits: number;
    salesTurnoverB2C: number;
    salesTurnoverB2B: number;
    taxableTurnover: number;
    outputGst: {
      cgst: number;
      sgst: number;
      igst: number;
      total: number;
    };
    itcExpenses: number;
    inputGstClaimable: {
      cgst: number;
      sgst: number;
      igst: number;
      total: number;
    };
    netTaxPayable: number;
    isNil: boolean;
  };
}

// Clean Indian number string e.g. " 1,49,703.08 " -> 149703.08
function parseIndianAmount(raw: string | undefined): number {
  if (!raw) return 0;
  const cleaned = raw.replace(/[^\d.-]/g, '');
  const val = parseFloat(cleaned);
  return isNaN(val) ? 0 : Math.abs(val);
}

// Parse CSV text properly handling quotes
function parseCsvRows(text: string): string[][] {
  const lines = text.split(/\r?\n/);
  const rows: string[][] = [];

  for (const line of lines) {
    if (!line.trim()) continue;
    const row: string[] = [];
    let insideQuote = false;
    let entry = '';

    for (let i = 0; i < line.length; i++) {
      const char = line[i];
      if (char === '"') {
        insideQuote = !insideQuote;
      } else if (char === ',' && !insideQuote) {
        row.push(entry.trim());
        entry = '';
      } else {
        entry += char;
      }
    }
    row.push(entry.trim());
    rows.push(row);
  }
  return rows;
}

export function parseBankStatement(csvContent: string, gstinStateCode: string = '29'): ParseResult {
  const rows = parseCsvRows(csvContent);

  let bankName = 'Unknown Bank';
  let accountNumber = '';
  let accountName = '';
  let periodFrom = '';
  let periodTo = '';
  let closingBalance = 0;

  // 1. Detect Bank & Metadata from headers
  const fullText = csvContent.slice(0, 3000);
  if (fullText.includes('Axis Bank') || fullText.includes('UTIB') || fullText.includes('CURRENT ACCOUNT FOR MCA')) {
    bankName = 'Axis Bank';
  } else if (fullText.includes('HDFC') || fullText.includes('HDFC000')) {
    bankName = 'HDFC Bank';
  } else if (fullText.includes('ICICI') || fullText.includes('ICIC000')) {
    bankName = 'ICICI Bank';
  } else if (fullText.includes('State Bank of India') || fullText.includes('SBIN')) {
    bankName = 'State Bank of India';
  }

  // Extract Name & Period
  for (const row of rows.slice(0, 20)) {
    const rowStr = row.join(' ');
    if (rowStr.includes('Name :-') || rowStr.includes('Customer Name')) {
      accountName = rowStr.replace(/Name :-|Customer Name/g, '').trim();
    }
    const accMatch = rowStr.match(/(?:Account No|A\/c No|Account Number)[^\d]*(\d{9,18})/i);
    if (accMatch) {
      accountNumber = accMatch[1];
    }
    const periodMatch = rowStr.match(/From\s*:\s*([\d/-]+)\s*To\s*:\s*([\d/-]+)/i);
    if (periodMatch) {
      periodFrom = periodMatch[1];
      periodTo = periodMatch[2];
    }
  }

  // 2. Identify Table Header row
  let headerIndex = -1;
  let colDate = -1;
  let colParticulars = -1;
  let colAmount = -1;
  let colType = -1; // CR/DR
  let colDebit = -1;
  let colCredit = -1;
  let colBalance = -1;
  let colChq = -1;

  for (let i = 0; i < Math.min(rows.length, 30); i++) {
    const row = rows[i].map(c => c.toLowerCase());
    for (let j = 0; j < row.length; j++) {
      const cell = row[j];
      if (cell.includes('date') && colDate === -1) colDate = j;
      if ((cell.includes('particular') || cell.includes('narration') || cell.includes('description')) && colParticulars === -1) colParticulars = j;
      if (cell.includes('debit/credit') || cell === 'cr/dr' || cell === 'type') colType = j;
      if (cell.includes('amount') && colAmount === -1) colAmount = j;
      if (cell.includes('debit') || cell.includes('withdrawal')) colDebit = j;
      if (cell.includes('credit') || cell.includes('deposit')) colCredit = j;
      if (cell.includes('balance') && colBalance === -1) colBalance = j;
      if ((cell.includes('cheque') || cell.includes('chq') || cell.includes('ref')) && colChq === -1) colChq = j;
    }
    if (colDate !== -1 && colParticulars !== -1 && (colType !== -1 || (colDebit !== -1 && colCredit !== -1))) {
      headerIndex = i;
      break;
    }
  }

  const transactions: ParsedTransaction[] = [];
  let totalCredits = 0;
  let totalDebits = 0;
  let txIdCounter = 1;

  const startRow = headerIndex !== -1 ? headerIndex + 1 : 16;

  for (let i = startRow; i < rows.length; i++) {
    const row = rows[i];
    if (row.length < 3) continue;

    const rowStr = row.join(' ').toLowerCase();
    if (rowStr.includes('opening balance') || rowStr.includes('transaction total') || rowStr.includes('closing balance')) {
      if (rowStr.includes('closing balance')) {
        closingBalance = parseIndianAmount(row[row.length - 1] || row[colBalance] || '0');
      }
      continue;
    }

    const dateStr = (colDate !== -1 && row[colDate]) ? row[colDate].trim() : '';
    // Must look like date (dd/mm/yyyy or yyyy-mm-dd)
    if (!dateStr || !/\d{1,4}[/-]\d{1,2}[/-]\d{1,4}/.test(dateStr)) continue;

    const particulars = (colParticulars !== -1 && row[colParticulars]) ? row[colParticulars].trim() : '';
    const chqNo = colChq !== -1 ? row[colChq]?.trim() : '';
    const balance = colBalance !== -1 ? parseIndianAmount(row[colBalance]) : undefined;

    let type: 'CR' | 'DR' = 'CR';
    let amount = 0;

    if (colType !== -1 && colAmount !== -1) {
      amount = parseIndianAmount(row[colAmount]);
      const typeRaw = (row[colType] || '').trim().toUpperCase();
      type = typeRaw.includes('DR') ? 'DR' : 'CR';
    } else if (colDebit !== -1 && colCredit !== -1) {
      const dr = parseIndianAmount(row[colDebit]);
      const cr = parseIndianAmount(row[colCredit]);
      if (cr > 0) {
        type = 'CR';
        amount = cr;
      } else {
        type = 'DR';
        amount = dr;
      }
    }

    if (amount <= 0) continue;

    if (type === 'CR') totalCredits += amount;
    else totalDebits += amount;

    // 3. Smart Categorization
    const desc = particulars.toLowerCase();
    let category: ParsedTransaction['category'] = 'OTHER';
    let itcEligible = false;
    let taxRate = 18; // standard GST rate for tech/consulting/services

    if (type === 'CR') {
      // Credits / Inflows
      if (desc.includes('refund') || desc.includes('reversal') || desc.includes('rfd')) {
        category = 'REFUND';
      } else if (desc.includes('edc') || desc.includes('razorpay') || desc.includes('cashfree') || desc.includes('paytm') || desc.includes('phonepe') || desc.includes('swipe')) {
        category = 'SALES_B2C'; // Gateway / card swipe sale
      } else if (desc.includes('p2a') || desc.includes('p2m') || desc.includes('payment') || desc.includes('upi')) {
        category = 'SALES_B2C'; // Retail customer sale
      } else if (desc.includes('pvt ltd') || desc.includes('private limited') || desc.includes('llp') || desc.includes('corporation')) {
        category = 'SALES_B2B';
      } else {
        category = 'SALES_B2C';
      }
    } else {
      // Debits / Expenses
      if (desc.includes('salary') || desc.includes('oct salary') || desc.includes('nov salary') || desc.includes('wages')) {
        category = 'SALARY';
        itcEligible = false;
      } else if (desc.includes('facebook') || desc.includes('google ads') || desc.includes('meta') || desc.includes('adsmanager')) {
        category = 'EXPENSE_ITC';
        itcEligible = true;
        taxRate = 18;
      } else if (desc.includes('cloudflare') || desc.includes('aws') || desc.includes('digitalocean') || desc.includes('github') || desc.includes('zoho')) {
        category = 'EXPENSE_ITC';
        itcEligible = true;
        taxRate = 18;
      } else if (desc.includes('gst @18%') || desc.includes('service chrgs') || desc.includes('bank charge')) {
        category = 'EXPENSE_ITC';
        itcEligible = true;
        taxRate = 18;
      } else if (desc.includes('delhivery') || desc.includes('blue dart') || desc.includes('dtdc') || desc.includes('courier')) {
        category = 'EXPENSE_ITC';
        itcEligible = true;
        taxRate = 18;
      } else if (desc.includes('jio') || desc.includes('airtel') || desc.includes('broadband') || desc.includes('internet')) {
        category = 'EXPENSE_ITC';
        itcEligible = true;
        taxRate = 18;
      } else if (desc.includes('indian oil') || desc.includes('petrol') || desc.includes('fuel') || desc.includes('bpcl') || desc.includes('hpcl')) {
        category = 'EXPENSE_NO_ITC'; // Sec 17(5) blocked
        itcEligible = false;
      } else if (desc.includes('return') || desc.includes('advance') || desc.includes('self trf')) {
        category = 'INTERNAL_TRANSFER';
        itcEligible = false;
      } else {
        category = 'OTHER';
        itcEligible = false;
      }
    }

    // Calculate Tax Breakdown
    // If gross amount includes 18% GST: Taxable Value = Amount / 1.18, Tax = Amount - Taxable
    let taxableValue = 0;
    let igst = 0;
    let cgst = 0;
    let sgst = 0;

    if (category === 'SALES_B2C' || category === 'SALES_B2B') {
      taxableValue = Math.round((amount / (1 + taxRate / 100)) * 100) / 100;
      const totalTax = Math.round((amount - taxableValue) * 100) / 100;
      // Intrastate (CGST 9% + SGST 9%)
      cgst = Math.round((totalTax / 2) * 100) / 100;
      sgst = Math.round((totalTax / 2) * 100) / 100;
    } else if (category === 'EXPENSE_ITC' && itcEligible) {
      // Expense ITC estimation
      taxableValue = Math.round((amount / (1 + taxRate / 100)) * 100) / 100;
      const itcTax = Math.round((amount - taxableValue) * 100) / 100;
      cgst = Math.round((itcTax / 2) * 100) / 100;
      sgst = Math.round((itcTax / 2) * 100) / 100;
    }

    transactions.push({
      id: `TX-${txIdCounter++}`,
      date: dateStr,
      particulars,
      chqNo,
      type,
      amount,
      balance,
      category,
      taxRate,
      itcEligible,
      taxableValue,
      igst,
      cgst,
      sgst,
    });
  }

  // 4. Summaries
  let salesTurnoverB2C = 0;
  let salesTurnoverB2B = 0;
  let outputCgst = 0;
  let outputSgst = 0;
  let outputIgst = 0;

  let itcExpenses = 0;
  let inputCgst = 0;
  let inputSgst = 0;
  let inputIgst = 0;

  for (const tx of transactions) {
    if (tx.category === 'SALES_B2C') {
      salesTurnoverB2C += tx.taxableValue;
      outputCgst += tx.cgst;
      outputSgst += tx.sgst;
      outputIgst += tx.igst;
    } else if (tx.category === 'SALES_B2B') {
      salesTurnoverB2B += tx.taxableValue;
      outputCgst += tx.cgst;
      outputSgst += tx.sgst;
      outputIgst += tx.igst;
    } else if (tx.category === 'EXPENSE_ITC' && tx.itcEligible) {
      itcExpenses += tx.taxableValue;
      inputCgst += tx.cgst;
      inputSgst += tx.sgst;
      inputIgst += tx.igst;
    }
  }

  const taxableTurnover = Math.round((salesTurnoverB2C + salesTurnoverB2B) * 100) / 100;
  const totalOutputGst = Math.round((outputCgst + outputSgst + outputIgst) * 100) / 100;
  const totalInputGst = Math.round((inputCgst + inputSgst + inputIgst) * 100) / 100;
  const netTaxPayable = Math.max(0, Math.round((totalOutputGst - totalInputGst) * 100) / 100);
  const isNil = taxableTurnover === 0;

  return {
    metadata: {
      bankName,
      accountNumber,
      accountName,
      periodFrom,
      periodTo,
      totalCredits: Math.round(totalCredits * 100) / 100,
      totalDebits: Math.round(totalDebits * 100) / 100,
      closingBalance,
    },
    transactions,
    summary: {
      totalCredits: Math.round(totalCredits * 100) / 100,
      totalDebits: Math.round(totalDebits * 100) / 100,
      salesTurnoverB2C: Math.round(salesTurnoverB2C * 100) / 100,
      salesTurnoverB2B: Math.round(salesTurnoverB2B * 100) / 100,
      taxableTurnover,
      outputGst: {
        cgst: Math.round(outputCgst * 100) / 100,
        sgst: Math.round(outputSgst * 100) / 100,
        igst: Math.round(outputIgst * 100) / 100,
        total: totalOutputGst,
      },
      itcExpenses: Math.round(itcExpenses * 100) / 100,
      inputGstClaimable: {
        cgst: Math.round(inputCgst * 100) / 100,
        sgst: Math.round(inputSgst * 100) / 100,
        igst: Math.round(inputIgst * 100) / 100,
        total: totalInputGst,
      },
      netTaxPayable,
      isNil,
    },
  };
}
