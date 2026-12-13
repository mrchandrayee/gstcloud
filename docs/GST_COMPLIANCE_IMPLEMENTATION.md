# GST compliance implementation notes

This document separates application calculations from government determinations and live portal operations.

## Implemented in this phase

- Tax invoice serial numbers are validated against the CGST Rule 46 maximum of 16 characters.
- GSTR-1 preparation classifies unregistered inter-State invoices as B2C Large using the period-sensitive threshold: above ₹2.5 lakh through July 2024 and above ₹1 lakh from August 2024. All intra-State unregistered supplies and lower-value inter-State supplies remain in the consolidated B2C Others bucket.
- HSN summaries are grouped by recipient class (B2B/B2C), HSN/SAC, GST rate and unit instead of incorrectly combining unlike supplies.
- GST rates are no longer silently defaulted to 18% or restricted to a stale hard-coded list. Users must explicitly enter a rate and are warned to verify the applicable HSN/SAC classification against current CBIC notifications. The application validates numeric bounds only; it does not certify legal rate applicability.
- Invoice line tax calculations use a shared helper with two-decimal monetary rounding and preserve the full tax amount when splitting intra-State tax into CGST and SGST.
- Inter-State calculations use IGST based on the place-of-supply decision supplied by the invoice workflow.
- E-Way Bill draft creation returns a general ₹50,000 Rule 138 threshold advisory based on the saved invoice value. It deliberately returns `REVIEW_REQUIRED`; it does not decide legal applicability because Rule 138 exceptions, exemptions and State notifications may apply.
- Invoice issuance is guarded by a conditional database update so two concurrent requests cannot both issue the same draft.

## Important legal and product boundaries

- Rule 46 requires supplier and recipient particulars, invoice serial number, date, HSN/SAC, description, quantity/UQC where applicable, taxable value, tax rate and tax amount, place of supply for inter-State supplies, and other prescribed particulars. The current invoice schema/UI still needs a completeness pass for supplier address, delivery address, UQC master validation, export/SEZ, reverse charge, credit/debit notes and document series.
- The current return-draft generator is not a complete GSTR-1 engine. Official GSTR-1 includes multiple tables including B2B, B2C, exports, credit/debit notes, advances, amendments, HSN summary and documents issued. Table 12 is split into B2B and B2C HSN summaries and Table 13 document details are mandatory from May 2025. These are outstanding implementation items before any export can be described as filing-ready.
- E-Invoice applicability is based on aggregate annual turnover in any preceding financial year from 2017-18 onwards, with exclusions and entity-specific conditions. The current product must capture the applicable taxpayer classification and turnover history before presenting a definitive applicability result.
- E-Invoice IRN/QR, GSTIN verification and E-Way Bill generation/cancellation/vehicle updates require an approved IRP/GSP/NIC adapter, onboarding, credentials and production access. Local draft creation is not government submission.
- No tax rate, HSN/SAC classification, exemption, place-of-supply decision or ITC eligibility should be inferred from a bank narration or a generic default rate.

## Official references

- CBIC, CGST Rules - Tax invoice rules: https://cbic-gst.gov.in/gst-invoice-rules.html
- GST Portal, GSTR-1 creation guide: https://tutorial.gst.gov.in/userguide/returns/Creation_of_Outward_Supplies_Return_in_GSTR-1.htm
- GSTN, E-Invoice API specifications and sandbox: https://www.gstn.org.in/e-invoicing
- IRIS IRP, E-Invoice mandate and applicability: https://einvoice6.gst.gov.in/content/einvoice-mandate/
- CBIC, E-Way Bill Rules: https://cbic-gst.gov.in/ewaybill-rules.html
- E-Way Bill System FAQ: https://docs.ewaybillgst.gov.in/html/faq.html
