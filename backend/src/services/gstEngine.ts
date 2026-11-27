import { ParseResult } from './bankParser';

export interface Gstr1JsonPayload {
  gstin: string;
  fp: string; // Return Period e.g. "112026"
  gt?: number; // Gross Turnover in previous FY
  cur_gt?: number; // Current Gross Turnover
  b2b?: Array<{
    ctin: string;
    inv: Array<{
      inum: string;
      idt: string;
      val: number;
      pos: string;
      rchrg: string;
      inv_typ: string;
      itms: Array<{
        num: number;
        itm_det: {
          txval: number;
          rt: number;
          iamt: number;
          camt: number;
          samt: number;
          csamt: number;
        };
      }>;
    }>;
  }>;
  b2cs?: Array<{
    sply_ty: 'INTRA' | 'INTER';
    pos: string;
    typ: string; // 'OE' (Other than E-Commerce)
    txval: number;
    rt: number;
    iamt: number;
    camt: number;
    samt: number;
    csamt: number;
  }>;
  hsn?: {
    data: Array<{
      num: number;
      hsn_sc: string;
      desc: string;
      uqc: string;
      qty: number;
      val: number;
      txval: number;
      iamt: number;
      camt: number;
      samt: number;
      csamt: number;
    }>;
  };
  doc_issue?: {
    doc_det: Array<{
      doc_num: number;
      docs: Array<{
        num: number;
        from: string;
        to: string;
        totnum: number;
        canc: number;
        net_issue: number;
      }>;
    }>;
  };
}

export interface Gstr3bSummary {
  gstin: string;
  ret_period: string;
  table3_1_outward_supplies: {
    taxable_value: number;
    igst: number;
    cgst: number;
    sgst: number;
    cess: number;
  };
  table4_itc_eligible: {
    all_other_itc: {
      igst: number;
      cgst: number;
      sgst: number;
      cess: number;
    };
    net_itc_available: {
      igst: number;
      cgst: number;
      sgst: number;
      cess: number;
    };
  };
  table6_tax_payable: {
    tax_liability: number;
    itc_utilized: number;
    tax_paid_in_cash: number;
  };
  is_nil: boolean;
}

export function generateGstr1Json(
  parseResult: ParseResult,
  gstin: string,
  returnPeriod: string = '112026',
  hsnCode: string = '998314', // Default IT/Consultancy HSN
  hsnDesc: string = 'Information technology and consultancy services'
): Gstr1JsonPayload {
  const stateCode = gstin.slice(0, 2) || '29';
  const { summary } = parseResult;

  const payload: Gstr1JsonPayload = {
    gstin,
    fp: returnPeriod,
    gt: 0,
    cur_gt: summary.taxableTurnover,
  };

  if (summary.isNil || summary.taxableTurnover === 0) {
    // Nil Return GSTR-1
    payload.b2cs = [];
    payload.hsn = { data: [] };
    payload.doc_issue = {
      doc_det: [
        {
          doc_num: 1,
          docs: [
            {
              num: 1,
              from: '0',
              to: '0',
              totnum: 0,
              canc: 0,
              net_issue: 0,
            },
          ],
        },
      ],
    };
    return payload;
  }

  // B2C Supplies (Table 7)
  if (summary.salesTurnoverB2C > 0) {
    payload.b2cs = [
      {
        sply_ty: 'INTRA',
        pos: stateCode,
        typ: 'OE',
        txval: summary.salesTurnoverB2C,
        rt: 18,
        iamt: summary.outputGst.igst,
        camt: summary.outputGst.cgst,
        samt: summary.outputGst.sgst,
        csamt: 0,
      },
    ];
  }

  // HSN Summary (Table 12)
  payload.hsn = {
    data: [
      {
        num: 1,
        hsn_sc: hsnCode,
        desc: hsnDesc,
        uqc: 'OTH',
        qty: 1,
        val: Math.round((summary.taxableTurnover + summary.outputGst.total) * 100) / 100,
        txval: summary.taxableTurnover,
        iamt: summary.outputGst.igst,
        camt: summary.outputGst.cgst,
        samt: summary.outputGst.sgst,
        csamt: 0,
      },
    ],
  };

  // Documents Issued (Table 13)
  const b2cCount = parseResult.transactions.filter(t => t.category === 'SALES_B2C').length || 1;
  payload.doc_issue = {
    doc_det: [
      {
        doc_num: 1, // 1 for Invoices for outward supply
        docs: [
          {
            num: 1,
            from: 'INV/001',
            to: `INV/${String(b2cCount).padStart(3, '0')}`,
            totnum: b2cCount,
            canc: 0,
            net_issue: b2cCount,
          },
        ],
      },
    ],
  };

  return payload;
}

export function generateGstr3bSummary(
  parseResult: ParseResult,
  gstin: string,
  returnPeriod: string = '112026'
): Gstr3bSummary {
  const { summary } = parseResult;

  const totalOutput = summary.outputGst.total;
  const totalInput = summary.inputGstClaimable.total;
  const cashPayable = Math.max(0, Math.round((totalOutput - totalInput) * 100) / 100);
  const itcUtilized = Math.min(totalOutput, totalInput);

  return {
    gstin,
    ret_period: returnPeriod,
    table3_1_outward_supplies: {
      taxable_value: summary.taxableTurnover,
      igst: summary.outputGst.igst,
      cgst: summary.outputGst.cgst,
      sgst: summary.outputGst.sgst,
      cess: 0,
    },
    table4_itc_eligible: {
      all_other_itc: {
        igst: summary.inputGstClaimable.igst,
        cgst: summary.inputGstClaimable.cgst,
        sgst: summary.inputGstClaimable.sgst,
        cess: 0,
      },
      net_itc_available: {
        igst: summary.inputGstClaimable.igst,
        cgst: summary.inputGstClaimable.cgst,
        sgst: summary.inputGstClaimable.sgst,
        cess: 0,
      },
    },
    table6_tax_payable: {
      tax_liability: totalOutput,
      itc_utilized: itcUtilized,
      tax_paid_in_cash: cashPayable,
    },
    is_nil: summary.isNil,
  };
}
