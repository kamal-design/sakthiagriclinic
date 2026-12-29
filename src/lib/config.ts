export const SITE_CONFIG = {
  brandName: "Sakthi Agri Clinic",
  brandNameTa: "சக்தி அக்ரி கிளினிக்",
  whatsappPhone: "919842200000", // Replace with live Sakthi Agri Clinic WhatsApp number
  missedCallPhone: "+91 98422 00000",
  supportEmail: "info@sakthiagriclinic.com",
  corporateOffice: {
    title: "Corporate Office — Coimbatore",
    titleTa: "தலைமை அலுவலகம் — கோயம்புத்தூர்",
    address: "Coimbatore - 641 034, Tamil Nadu, India",
    hours: "Mon–Sat, 9:30 AM – 6:30 PM IST",
    mapQuery: "https://maps.google.com/?q=Coimbatore+641034+Tamil+Nadu",
  },
  clinicAndNursery: {
    title: "Karamadai Agri Clinic & SAB Nursery",
    titleTa: "காரமடை அக்ரி கிளினிக் & SAB நாற்றங்கால்",
    address: "Karamadai, Mettupalayam Road, Coimbatore - 641 104, Tamil Nadu",
    hours: "Mon–Sat, 8:30 AM – 6:00 PM IST",
    mapQuery: "https://maps.google.com/?q=Karamadai+Coimbatore+Tamil+Nadu",
  },
  gstin: "33XXXXX0000X1Z5 (Verify before launch)",
  grievanceOfficer: {
    name: "Grievance Officer — Sakthi Agri Clinic",
    email: "grievance@sakthiagriclinic.com",
    responseSla: "Acknowledgement within 48 hours; resolution within 30 days (Consumer Protection E-Commerce Rules).",
  },
};

export function buildWhatsAppUrl(message: string): string {
  return `https://wa.me/${SITE_CONFIG.whatsappPhone}?text=${encodeURIComponent(message)}`;
}

export function formatINR(amount: number): string {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount);
}

export function formatINRPrecise(amount: number): string {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);
}

export function backOutGst(mrpInclusive: number, gstSlab: 0 | 5 | 18) {
  if (gstSlab === 0) {
    return {
      taxableValue: mrpInclusive,
      gstAmount: 0,
    };
  }
  const taxableValue = mrpInclusive / (1 + gstSlab / 100);
  const gstAmount = mrpInclusive - taxableValue;
  return {
    taxableValue,
    gstAmount,
  };
}
