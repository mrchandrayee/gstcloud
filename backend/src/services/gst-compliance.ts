/**
 * GST compliance calculation helpers.
 * These are application-side calculations and validation aids, not a substitute
 * for determining tax classification, place of supply, exemptions or statutory liability.
 */
export type TaxCalculationInput = {
  quantity: number;
  unitPrice: number;
  discountPercent: number;
  gstRate: number;
  cess: number;
};
export type TaxComponents = {
  taxableValue: number;
  taxAmount: number;
  cgst: number;
  sgst: number;
  igst: number;
  cess: number;
  lineTotal: number;
};
const roundToPaise = (value: number): number => {
  if (!Number.isFinite(value) || Math.abs(value) > Number.MAX_SAFE_INTEGER / 100) {
    throw new Error('Amount is outside the supported calculation range.');
  }
  return Math.round((value + Number.EPSILON) * 100) / 100;
};
/** Rule 46 requires a consecutive invoice serial number not exceeding 16 characters. */
export function isValidInvoiceNumber(value: string): boolean {
  return /^[A-Z0-9/-]{1,16}$/i.test(String(value || '').trim());
}
/** The caller determines intra/inter-State treatment from the legally reviewed place of supply. */
export function calculateTaxComponents(input: TaxCalculationInput, intraState: boolean): TaxComponents {
  const { quantity, unitPrice, discountPercent, gstRate, cess } = input;
  if (![quantity, unitPrice, discountPercent, gstRate, cess].every(Number.isFinite)) {
    throw new Error('Invoice line contains a non-finite numeric value.');
  }
  if (quantity <= 0 || unitPrice < 0 || discountPercent < 0 || discountPercent > 100 || gstRate < 0 || gstRate > 100 || cess < 0) {
    throw new Error('Invoice line contains an invalid quantity, price, discount, tax rate or cess amount.');
  }
  const taxableValue = roundToPaise(quantity * unitPrice * (1 - discountPercent / 100));
  const taxAmount = roundToPaise(taxableValue * gstRate / 100);
  const cgst = intraState ? roundToPaise(taxAmount / 2) : 0;
  const sgst = intraState ? roundToPaise(taxAmount - cgst) : 0;
  const igst = intraState ? 0 : taxAmount;
  const roundedCess = roundToPaise(cess);
  const lineTotal = roundToPaise(taxableValue + taxAmount + roundedCess);
  return { taxableValue, taxAmount, cgst, sgst, igst, cess: roundedCess, lineTotal };
}
/**
 * Rule 138 has a general ₹50,000 consignment-value trigger, subject to
 * exceptions, exemptions and State notifications. This helper intentionally
 * returns an advisory, never a definitive legal applicability decision.
 */
export function ewayBillThresholdAdvisory(consignmentValue: number) {
  if (!Number.isFinite(consignmentValue) || consignmentValue < 0) {
    throw new Error('Consignment value must be a non-negative finite amount.');
  }
  return {
    generalThresholdInr: 50000,
    exceedsGeneralThreshold: consignmentValue > 50000,
    determination: 'REVIEW_REQUIRED' as const,
    note: 'Check applicable Rule 138 exceptions, exemptions and State notifications before deciding whether an e-way bill is mandatory.',
  };
}

/**
 * GSTR-1 B2C Large classification: inter-State supplies to unregistered
 * recipients above the invoice-value threshold. GST Portal guidance changed
 * the threshold from >₹2.5 lakh to >₹1 lakh from the August 2024 tax period.
 */
export function isB2CLInvoice(input: { returnPeriod: string; supplierStateCode: string; placeOfSupply: string; invoiceValue: number }): boolean {
  if (!/^\\d{6}$/.test(input.returnPeriod) || !Number.isFinite(input.invoiceValue) || input.invoiceValue < 0) {
    throw new Error('Invalid return period or invoice value for B2C classification.');
  }
  const threshold = input.returnPeriod >= '202408' ? 100000 : 250000;
  return input.placeOfSupply !== input.supplierStateCode && input.invoiceValue > threshold;
}

/**
 * Validate numeric input only. Whether a rate legally applies to a specific
 * HSN/SAC, supply type, exemption or effective date must be checked against
 * the current CBIC notification; the app does not infer that from the code.
 */
export function isValidGstRate(rate: number): boolean {
  return Number.isFinite(rate) && rate >= 0 && rate <= 100;
}
