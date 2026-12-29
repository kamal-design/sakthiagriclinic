import { z } from "zod";
import { Product } from "./types";

/**
 * Hard-coded Compliance Rule:
 * Only allow open CART checkout when:
 * 1) checkoutMode === "CART"
 * 2) If product requires regulatory proof (pest, wilt, or biostimulant claims), regNumber is present
 * 3) Valid HSN code and GST slab (0, 5, or 18), plus batch/expiry metadata
 * Red Sandalwood & Rosewood remain strictly OFFLINE_RESTRICTED.
 */
export function isProductCartEligible(product: Product): {
  eligible: boolean;
  reason?: string;
} {
  if (product.checkoutMode !== "CART") {
    return {
      eligible: false,
      reason: `Checkout mode is ${product.checkoutMode}; open cart checkout is blocked.`,
    };
  }
  if (product.requiresRegNumber && !product.regNumber?.trim()) {
    return {
      eligible: false,
      reason: "Missing verified FCO Schedule VI / CIB&RC registration number.",
    };
  }
  if (!product.hsnCode.trim() || ![0, 5, 18].includes(product.gstSlab)) {
    return {
      eligible: false,
      reason: "Missing valid HSN code or GST slab (0%, 5%, 18%).",
    };
  }
  if (!product.batchNo.trim() || !product.expiryDate.trim()) {
    return {
      eligible: false,
      reason: "Missing mandatory Legal Metrology batch or expiry metadata.",
    };
  }
  return { eligible: true };
}

export const CreateOrderSchema = z.object({
  idempotencyKey: z.string().min(8).max(128),
  buyerName: z.string().min(2).max(120),
  buyerWhatsapp: z.string().regex(/^[6-9]\d{9}$/, "Enter valid 10-digit Indian mobile number"),
  deliveryAddress: z.string().min(6).max(400),
  deliveryStateCode: z.string().min(2).max(4).default("TN"),
  buyerGstin: z
    .string()
    .regex(/^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/)
    .optional()
    .or(z.literal("")),
  paymentMode: z.enum(["UPI", "COD"]),
  whatsappOptIn: z.boolean().default(false),
  items: z
    .array(
      z.object({
        sku: z.string().min(2),
        packId: z.string().min(1),
        quantity: z.number().int().min(1).max(200),
      })
    )
    .min(1),
});

export const FarmVisitSchema = z.object({
  fullName: z.string().min(2).max(120),
  whatsappNumber: z.string().regex(/^[6-9]\d{9}$/, "Valid 10-digit number required"),
  email: z.string().email().optional().or(z.literal("")),
  pincode: z.string().regex(/^\d{6}$/, "Valid 6-digit pincode required"),
  district: z.string().min(2),
  gpsLat: z.number().min(-90).max(90).nullable().optional(),
  gpsLng: z.number().min(-180).max(180).nullable().optional(),
  totalArea: z.number().positive().max(10000),
  areaUnit: z.enum(["acre", "cent", "hectare"]).default("acre"),
  cropAllocations: z
    .array(
      z.object({
        crop: z.string().min(1),
        acres: z.number().positive(),
      })
    )
    .min(1),
  preferredDate: z.string().min(8),
  issueSummary: z.string().max(500).optional(),
  whatsappOptIn: z.boolean().default(false),
});

export const EsgProposalSchema = z.object({
  organizationName: z.string().min(2).max(160),
  contactName: z.string().min(2).max(120),
  whatsappOrPhone: z.string().min(10).max(15),
  email: z.string().email(),
  serviceFocus: z.enum([
    "MICRO_ALGAE_CO2",
    "SEWAGE_LAKE_BIOREMEDIATION",
    "MUNICIPAL_WASTE",
    "CSR_WATERSHED_GREENBELT",
  ]),
  siteDistrict: z.string().min(2),
  estimatedScale: z.string().min(2).max(200),
});
