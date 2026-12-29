export type Language = "en" | "ta";

export type CheckoutMode =
  | "CART"
  | "NURSERY_PREBOOK"
  | "RFQ_ONLY"
  | "OFFLINE_RESTRICTED";

export type RegType =
  | "FCO_SCH_VI"
  | "FCO_BIOFERT"
  | "CIBRC"
  | "SEEDS_ACT"
  | "NONE";

export type StatusVariant = "safe" | "warn" | "danger" | "info";

export type ShippingClass =
  | "PARCEL"
  | "COOL_DG_SURFACE"
  | "LORRY_PARCEL"
  | "NURSERY_PICKUP";

export type GstSlab = 0 | 5 | 18;

export interface BilingualText {
  en: string;
  ta: string;
}

export interface PackOption {
  id: string;
  label: string;
  mrp: number;
  price: number;
  weightLabel: string;
  inStock: boolean;
}

export interface DosageRow {
  crop: BilingualText;
  issue: BilingualText;
  dosePerLiter: string;
  dosePerAcre: string;
  waterLitersPerAcre: number;
  methodAndWait: BilingualText;
  waitingPeriodDays: number;
}

export interface Product {
  id: string;
  slug: string;
  sku: string;
  name: BilingualText;
  shortDesc: BilingualText;
  category:
    | "Bio-Inputs"
    | "Crop Care Kits"
    | "Nursery"
    | "Lab Kits"
    | "Soil Conditioners"
    | "Agri Machines";
  bioFirst: boolean;
  crops: string[];
  problems: string[];
  badge: {
    variant: StatusVariant;
    label: BilingualText;
  };
  checkoutMode: CheckoutMode;
  requiresRegNumber: boolean;
  regType: RegType;
  regNumber?: string | null;
  regAuthority?: string;
  qrVerifyUrl: string;
  ecoTags: string[];
  manufacturerAndPacker: string;
  countryOfOrigin: string;
  hsnCode: string;
  gstSlab: GstSlab;
  shippingClass: ShippingClass;
  shippingEta: string;
  batchNo: string;
  expiryDate: string;
  packs: PackOption[];
  dosageSchedule: DosageRow[];
  audioGuideSummary: BilingualText;
  emojiIcon: string;
  imageTint: string;
}

export interface CropTile {
  id: string;
  name: BilingualText;
  subtitle: BilingualText;
  emoji: string;
  filterKey: string;
  tint: string;
}

export interface NurseryVariety {
  id: string;
  name: BilingualText;
  spacingFt: string;
  plantsPerAcre: number;
  plantsPerHa: number;
  co2KgPerTreePerYear: number;
  plantingWindow: BilingualText;
  sourceOrigin: string;
  checkoutMode: CheckoutMode;
  pricePerSapling?: number;
  availableQty: number;
  advancePct: number;
  badgeVariant: StatusVariant;
  badgeLabel: BilingualText;
  emoji: string;
}

export interface CaseStudy {
  id: string;
  slug: string;
  title: BilingualText;
  crop: string;
  location: string;
  metricHeadline: string;
  summary: BilingualText;
  keyResults: BilingualText[];
  relatedProductSlugs: string[];
}

export interface CartItem {
  product: Product;
  pack: PackOption;
  quantity: number;
}
