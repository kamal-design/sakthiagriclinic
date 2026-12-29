export type AgriGstRate = 0 | 5 | 18;

export interface AgriLineTaxBreakdown {
  lineTotal: number;
  taxableValue: number;
  cgst: number;
  sgst: number;
  igst: number;
  gstRatePercent: AgriGstRate;
  isIntraState: boolean;
}

/**
 * Pure GST 2.0 back-calculation utility for MRP-inclusive Indian agri-inputs.
 * Never adds tax on top of printed MRP; guarantees cgst + sgst + taxableValue === lineTotal.
 */
export function calculateAgriLineTax(
  mrpInclusiveRupees: number,
  quantity: number,
  gstRatePercent: AgriGstRate,
  deliveryStateCode: string
): AgriLineTaxBreakdown {
  const safeQty = Math.max(0, Math.floor(quantity));
  const lineTotal = +(mrpInclusiveRupees * safeQty).toFixed(2);
  const taxableValue = +((lineTotal * 100) / (100 + gstRatePercent)).toFixed(2);
  const totalGst = +(lineTotal - taxableValue).toFixed(2);
  const isIntraState = deliveryStateCode.trim().toUpperCase() === "TN";

  const cgst = isIntraState ? +(totalGst / 2).toFixed(2) : 0;
  const sgst = isIntraState ? +(totalGst - cgst).toFixed(2) : 0;
  const igst = isIntraState ? 0 : totalGst;

  return {
    lineTotal,
    taxableValue,
    cgst,
    sgst,
    igst,
    gstRatePercent,
    isIntraState,
  };
}
