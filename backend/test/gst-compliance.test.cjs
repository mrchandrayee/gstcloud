const test = require('node:test');
const assert = require('node:assert/strict');
const { calculateTaxComponents, ewayBillThresholdAdvisory, isValidInvoiceNumber, isB2CLInvoice, isValidGstRate } = require('../.test-build/gst-compliance.js');

test('invoice serial numbers follow the 16 character Rule 46 limit', () => {
  assert.equal(isValidInvoiceNumber('INV-2026/001'), true);
  assert.equal(isValidInvoiceNumber('1234567890123456'), true);
  assert.equal(isValidInvoiceNumber('12345678901234567'), false);
  assert.equal(isValidInvoiceNumber('INV 001'), false);
});

test('intra-State invoice tax splits into CGST and SGST without losing a paisa', () => {
  const result = calculateTaxComponents({ quantity: 2, unitPrice: 100, discountPercent: 10, gstRate: 18, cess: 0 }, true);
  assert.deepEqual(result, { taxableValue: 180, taxAmount: 32.4, cgst: 16.2, sgst: 16.2, igst: 0, cess: 0, lineTotal: 212.4 });
});

test('inter-State invoice tax is charged as IGST, not CGST plus SGST', () => {
  const result = calculateTaxComponents({ quantity: 1, unitPrice: 1000, discountPercent: 0, gstRate: 18, cess: 0 }, false);
  assert.equal(result.igst, 180);
  assert.equal(result.cgst, 0);
  assert.equal(result.sgst, 0);
  assert.equal(result.lineTotal, 1180);
});

test('invalid line amounts are rejected rather than silently calculated', () => {
  assert.throws(() => calculateTaxComponents({ quantity: 0, unitPrice: 100, discountPercent: 0, gstRate: 18, cess: 0 }, true));
  assert.throws(() => calculateTaxComponents({ quantity: 1, unitPrice: 100, discountPercent: 120, gstRate: 18, cess: 0 }, true));
});

test('Rule 138 threshold is advisory and treats exactly INR 50,000 as not exceeding the general threshold', () => {
  assert.equal(ewayBillThresholdAdvisory(50000).exceedsGeneralThreshold, false);
  assert.equal(ewayBillThresholdAdvisory(50000.01).exceedsGeneralThreshold, true);
  assert.equal(ewayBillThresholdAdvisory(50000).determination, 'REVIEW_REQUIRED');
});

test('B2C large threshold follows the GSTR-1 period transition and requires inter-State supply', () => {
  assert.equal(isB2CLInvoice({ returnPeriod: '202408', supplierStateCode: '29', placeOfSupply: '07', invoiceValue: 100000.01 }), true);
  assert.equal(isB2CLInvoice({ returnPeriod: '202408', supplierStateCode: '29', placeOfSupply: '07', invoiceValue: 100000 }), false);
  assert.equal(isB2CLInvoice({ returnPeriod: '202407', supplierStateCode: '29', placeOfSupply: '07', invoiceValue: 200000 }), false);
  assert.equal(isB2CLInvoice({ returnPeriod: '202407', supplierStateCode: '29', placeOfSupply: '07', invoiceValue: 250000.01 }), true);
  assert.equal(isB2CLInvoice({ returnPeriod: '202408', supplierStateCode: '29', placeOfSupply: '29', invoiceValue: 500000 }), false);
});

test('GST rate accepts explicit numeric rates but does not claim HSN applicability', () => {
  assert.equal(isValidGstRate(0), true);
  assert.equal(isValidGstRate(0.125), true);
  assert.equal(isValidGstRate(0.75), true);
  assert.equal(isValidGstRate(18), true);
  assert.equal(isValidGstRate(100.01), false);
  assert.equal(isValidGstRate(Number.NaN), false);
});
