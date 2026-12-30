import { PrismaClient, CheckoutMode, RegType, ShippingClass, UserRole } from "@prisma/client";
import { LEGACY_CLIENTS, LEGACY_TEAM_MEMBERS, LEGACY_TECHNOLOGIES } from "./seed-data/about";
import { LEGACY_NURSERY_SEED, LEGACY_SERVICES } from "./seed-data/catalog";
import { LEGACY_CASE_STUDIES } from "./seed-data/projects";
import { PRODUCTS } from "../src/lib/data";

const prisma = new PrismaClient();

async function seed() {
  for (const member of LEGACY_TEAM_MEMBERS) {
    await prisma.teamMember.upsert({
      where: { slug: member.slug },
      update: member,
      create: member,
    });
  }

  for (const client of LEGACY_CLIENTS) {
    await prisma.client.upsert({
      where: { slug: client.slug },
      update: client,
      create: client,
    });
  }

  for (const tech of LEGACY_TECHNOLOGIES) {
    await prisma.technology.upsert({
      where: { slug: tech.slug },
      update: tech,
      create: tech,
    });
  }

  for (const s of LEGACY_SERVICES) {
    await prisma.service.upsert({
      where: { slug: s.slug },
      update: s,
      create: s,
    });
  }

  for (const n of LEGACY_NURSERY_SEED) {
    await prisma.nurseryInventory.upsert({
      where: { slug: n.slug },
      update: n,
      create: n,
    });
  }

  for (const cs of LEGACY_CASE_STUDIES) {
    await prisma.caseStudy.upsert({
      where: { slug: cs.slug },
      update: cs,
      create: cs,
    });
  }

  for (const p of PRODUCTS) {
    const primaryPack = p.packs[0];
    const productRow = await prisma.product.upsert({
      where: { sku: p.sku },
      update: {
        slug: p.slug,
        nameEn: p.name.en,
        nameTa: p.name.ta,
        category: p.category,
        checkoutMode: p.checkoutMode as CheckoutMode,
        mrpPaise: (primaryPack?.mrp ?? 0) * 100,
        sellingPricePaise: (primaryPack?.price ?? 0) * 100,
        hsnCode: p.hsnCode,
        gstRate: p.gstSlab,
        batchNo: p.batchNo,
        expiryDate: p.expiryDate,
        regType: p.regType as RegType,
        regNumber: p.regNumber ?? null,
        qrVerifyUrl: p.qrVerifyUrl,
        shippingClass: p.shippingClass as ShippingClass,
        ecoTags: p.ecoTags,
      },
      create: {
        sku: p.sku,
        slug: p.slug,
        nameEn: p.name.en,
        nameTa: p.name.ta,
        category: p.category,
        checkoutMode: p.checkoutMode as CheckoutMode,
        mrpPaise: (primaryPack?.mrp ?? 0) * 100,
        sellingPricePaise: (primaryPack?.price ?? 0) * 100,
        hsnCode: p.hsnCode,
        gstRate: p.gstSlab,
        batchNo: p.batchNo,
        expiryDate: p.expiryDate,
        regType: p.regType as RegType,
        regNumber: p.regNumber ?? null,
        qrVerifyUrl: p.qrVerifyUrl,
        shippingClass: p.shippingClass as ShippingClass,
        ecoTags: p.ecoTags,
      },
    });

    await prisma.dosageSchedule.deleteMany({
      where: { productId: productRow.id },
    });
    for (const d of p.dosageSchedule) {
      await prisma.dosageSchedule.create({
        data: {
          productId: productRow.id,
          cropEn: d.crop.en,
          cropTa: d.crop.ta,
          targetIssue: d.issue.en,
          dosePerLiter: d.dosePerLiter,
          dosePerAcre: d.dosePerAcre,
          waterLitersPerAcre: d.waterLitersPerAcre,
          applicationMethod: d.methodAndWait.en,
          waitingPeriodDays: d.waitingPeriodDays,
        },
      });
    }
  }

  // Seed Unified Users (4 Staff Roles + Sample Farmers)
  const superAdmin = await prisma.user.upsert({
    where: { phoneWhatsapp: "9442253021" },
    update: { role: UserRole.SUPER_ADMIN, fullName: "P. Balasubramanian" },
    create: {
      role: UserRole.SUPER_ADMIN,
      fullName: "P. Balasubramanian",
      phoneWhatsapp: "9442253021",
      email: "director@sakthiagriclinic.com",
      district: "Coimbatore",
      pincode: "641104",
      preferredLocale: "en",
    },
  });

  await prisma.user.upsert({
    where: { phoneWhatsapp: "9442253022" },
    update: { role: UserRole.LAB_TECH, fullName: "Dr. S. Ravichandran (Lab)" },
    create: {
      role: UserRole.LAB_TECH,
      fullName: "Dr. S. Ravichandran (Lab)",
      phoneWhatsapp: "9442253022",
      email: "lab@sakthiagriclinic.com",
      district: "Coimbatore",
      pincode: "641104",
      preferredLocale: "ta",
    },
  });

  await prisma.user.upsert({
    where: { phoneWhatsapp: "9442253023" },
    update: { role: UserRole.AGRONOMIST, fullName: "B. Uma Maheswari (Agronomist)" },
    create: {
      role: UserRole.AGRONOMIST,
      fullName: "B. Uma Maheswari (Agronomist)",
      phoneWhatsapp: "9442253023",
      email: "agronomy@sakthiagriclinic.com",
      district: "Coimbatore",
      pincode: "641104",
      preferredLocale: "ta",
    },
  });

  await prisma.user.upsert({
    where: { phoneWhatsapp: "9442253024" },
    update: { role: UserRole.DISPATCHER, fullName: "K. Shiva (Dispatch & Nursery)" },
    create: {
      role: UserRole.DISPATCHER,
      fullName: "K. Shiva (Dispatch & Nursery)",
      phoneWhatsapp: "9442253024",
      email: "dispatch@sakthiagriclinic.com",
      district: "Coimbatore",
      pincode: "641104",
      preferredLocale: "ta",
    },
  });

  await prisma.user.upsert({
    where: { phoneWhatsapp: "9442253025" },
    update: { role: UserRole.SHOP_MANAGER, fullName: "R. Prakash (JV Shop Manager)" },
    create: {
      role: UserRole.SHOP_MANAGER,
      fullName: "R. Prakash (JV Shop Manager)",
      phoneWhatsapp: "9442253025",
      email: "jvshop@sakthiagriclinic.com",
      district: "Coimbatore",
      pincode: "641104",
      preferredLocale: "ta",
    },
  });

  const farmer1 = await prisma.user.upsert({
    where: { phoneWhatsapp: "9842211111" },
    update: {
      fullName: "Senthil Kumar R.",
      district: "Coimbatore",
      pincode: "641104",
      totalAcres: 4.5,
      cropsList: ["Coconut", "Banana"],
    },
    create: {
      role: UserRole.FARMER,
      fullName: "Senthil Kumar R.",
      phoneWhatsapp: "9842211111",
      district: "Coimbatore",
      pincode: "641104",
      totalAcres: 4.5,
      cropsList: ["Coconut", "Banana"],
      preferredLocale: "ta",
    },
  });

  const farmer2 = await prisma.user.upsert({
    where: { phoneWhatsapp: "9842222222" },
    update: {
      fullName: "Muruganandam K.",
      district: "Erode",
      pincode: "638001",
      totalAcres: 6.0,
      cropsList: ["Sugarcane", "Turmeric"],
    },
    create: {
      role: UserRole.FARMER,
      fullName: "Muruganandam K.",
      phoneWhatsapp: "9842222222",
      district: "Erode",
      pincode: "638001",
      totalAcres: 6.0,
      cropsList: ["Sugarcane", "Turmeric"],
      preferredLocale: "ta",
    },
  });

  // Seed Structured Soil & Water Lab Reports
  await prisma.soilWaterReport.upsert({
    where: { sampleCode: "SAC-LAB-2026-0412" },
    update: {},
    create: {
      sampleCode: "SAC-LAB-2026-0412",
      farmerId: farmer1.id,
      reportType: "SOIL",
      collectedAt: new Date("2026-12-20"),
      status: "PUBLISHED",
      ph: 7.9,
      ecDsM: 1.15,
      organicCarbonPct: 0.42,
      nitrogenKgHa: 210,
      phosphorusKgHa: 18,
      potassiumKgHa: 265,
      extraMetricsJson: { zincPpm: 0.55, boronPpm: 0.31, waterTdsPpm: 680 },
      agronomistNotesEn:
        "Organic carbon is low (0.42%) and Boron is deficient. Apply SAB VERMI TREAT + Neem Cake in coconut basins to reduce urea runoff.",
      agronomistNotesTa:
        "மண்ணில் கரிம சத்து (0.42%) மற்றும் போரான் குறைவாக உள்ளது. தென்னை வட்டத்தில் SAB வெர்மி டிரீட் + வேப்பம் புண்ணாக்கு இடவும்.",
      recommendedSkus: ["SAC-BIO-004", "SAC-BIO-003", "SAC-KIT-010"],
      pdfUrl: "/docs/sample-soil-report-0412.pdf",
      publishedById: superAdmin.id,
      publishedAt: new Date("2026-12-24"),
    },
  });

  await prisma.soilWaterReport.upsert({
    where: { sampleCode: "SAC-LAB-2026-0418" },
    update: {},
    create: {
      sampleCode: "SAC-LAB-2026-0418",
      farmerId: farmer2.id,
      reportType: "WATER",
      collectedAt: new Date("2026-12-28"),
      status: "TESTING",
      ph: 8.3,
      ecDsM: 2.1,
      extraMetricsJson: { waterTdsPpm: 1380, sar: 6.4 },
      recommendedSkus: ["SAC-MIN-001"],
    },
  });

  // Seed Farm Visits (with Corridor Clustering)
  await prisma.farmVisit.upsert({
    where: { requestId: "FV-2026-1001" },
    update: {},
    create: {
      requestId: "FV-2026-1001",
      fullName: "Senthil Kumar R.",
      whatsappNumber: "9842211111",
      pincode: "641104",
      district: "Coimbatore",
      gpsLat: 11.2012,
      gpsLng: 76.9589,
      totalArea: 4.5,
      areaUnit: "acre",
      cropAllocationsJson: [{ crop: "Coconut", acres: 3.0 }, { crop: "Banana", acres: 1.5 }],
      preferredDate: "2026-12-31",
      status: "ASSIGNED",
      assignedCorridor: "Coimbatore–Karamadai–Mettupalayam",
      assignedAgronomist: "B. Uma Maheswari",
      whatsappOptIn: true,
    },
  });

  await prisma.farmVisit.upsert({
    where: { requestId: "FV-2026-1002" },
    update: {},
    create: {
      requestId: "FV-2026-1002",
      fullName: "Muruganandam K.",
      whatsappNumber: "9842222222",
      pincode: "638001",
      district: "Erode",
      gpsLat: 11.3410,
      gpsLng: 77.7172,
      totalArea: 6.0,
      areaUnit: "acre",
      cropAllocationsJson: [{ crop: "Sugarcane", acres: 4.0 }, { crop: "Turmeric", acres: 2.0 }],
      preferredDate: "2027-01-02",
      status: "NEW",
      assignedCorridor: "Erode–Salem NH544",
      whatsappOptIn: true,
    },
  });

  // Seed Sample Orders for /admin/sales, /my-farm & GSTR-1 Export
  const verminProd = await prisma.product.findUnique({ where: { sku: "SAC-BIO-004" } });
  const labProd = await prisma.product.findUnique({ where: { sku: "SAC-LAB-101" } });

  if (verminProd && labProd) {
    await prisma.order.upsert({
      where: { idempotencyKey: "seed_order_senthil_001" },
      update: {},
      create: {
        id: "SAC-901241",
        idempotencyKey: "seed_order_senthil_001",
        razorpayOrderId: "order_sac_seed_001",
        razorpayPaymentId: "pay_sac_seed_001",
        paymentStatus: "CAPTURED",
        dispatchStatus: "AWAITING_DISPATCH",
        shippingClass: "LORRY_PARCEL",
        buyerName: "Senthil Kumar R.",
        buyerWhatsapp: "9842211111",
        deliveryState: "TN",
        whatsappOptIn: true,
        items: {
          create: [
            {
              productId: verminProd.id,
              quantity: 2,
              lineHsn: verminProd.hsnCode,
              lineTaxablePaise: 45714,
              cgstPaise: 1143,
              sgstPaise: 1143,
              igstPaise: 0,
            },
          ],
        },
      },
    });

    await prisma.order.upsert({
      where: { idempotencyKey: "seed_order_murugan_002" },
      update: {},
      create: {
        id: "SAC-901242",
        idempotencyKey: "seed_order_murugan_002",
        paymentStatus: "COD_PENDING",
        dispatchStatus: "DISPATCHED",
        shippingClass: "PARCEL",
        carrierName: "ST Courier TN",
        trackingNumber: "STTN8849201",
        dispatchedAt: new Date("2026-12-28"),
        buyerName: "Muruganandam K.",
        buyerWhatsapp: "9842222222",
        buyerGstin: "33AABCM1234F1Z2",
        deliveryState: "TN",
        whatsappOptIn: true,
        items: {
          create: [
            {
              productId: labProd.id,
              quantity: 1,
              lineHsn: labProd.hsnCode,
              lineTaxablePaise: 46610,
              cgstPaise: 4195,
              sgstPaise: 4195,
              igstPaise: 0,
            },
          ],
        },
      },
    });
  }

  // Seed Nursery Bookings (Seasonal + Forest Restricted Queue)
  const coconutNursery = await prisma.nurseryInventory.findUnique({ where: { slug: "coconut-vpk1-dxt" } });
  const redSandalNursery = await prisma.nurseryInventory.findUnique({ where: { slug: "red-sandal-indigenous" } });

  if (coconutNursery) {
    await prisma.nurseryBooking.upsert({
      where: { bookingRef: "SAB-2026-301" },
      update: {},
      create: {
        bookingRef: "SAB-2026-301",
        nurseryId: coconutNursery.id,
        farmerName: "Senthil Kumar R.",
        phoneWhatsapp: "9842211111",
        quantity: 140,
        seasonSlot: "May–Jun (Pre-Monsoon)",
        advancePaid: 8190,
        status: "CONFIRMED",
      },
    });
  }
  if (redSandalNursery) {
    await prisma.nurseryBooking.upsert({
      where: { bookingRef: "SAB-RS-2026-09" },
      update: {},
      create: {
        bookingRef: "SAB-RS-2026-09",
        nurseryId: redSandalNursery.id,
        farmerName: "Karthik Estate Holdings",
        phoneWhatsapp: "9842233333",
        quantity: 500,
        seasonSlot: "Permit Verification First",
        advancePaid: 0,
        status: "FOREST_OFFLINE_QUEUE",
        notes: "Awaiting TN Timber Transit Rule Form verification before quoting.",
      },
    });
  }

  // Seed AI Crop Doctor Escalations
  await prisma.aiEscalation.upsert({
    where: { ticketCode: "AI-ESC-2026-011" },
    update: {},
    create: {
      ticketCode: "AI-ESC-2026-011",
      farmerName: "Palanisamy V.",
      phoneWhatsapp: "9842244444",
      crop: "Banana",
      symptomText: "Sudden yellowing of outer leaves and brown vascular streaks in 4-month Nendran.",
      photoLabel: "banana-leaf-wilt-011.jpg",
      confidencePct: 48,
      severity: "OUTBREAK",
      status: "OPEN",
      recommendedSkus: ["SAC-BIO-002", "SAC-BIO-003"],
    },
  });

  await prisma.esgProposal.upsert({
    where: { proposalId: "ESG-2026-801" },
    update: {},
    create: {
      proposalId: "ESG-2026-801",
      organizationName: "Tiruppur Green Textile CETP",
      contactName: "R. Arvind",
      whatsappOrPhone: "9842255555",
      email: "ehs@tiruppurcetp.example",
      serviceFocus: "SEWAGE_LAKE_BIOREMEDIATION",
      siteDistrict: "Tiruppur",
      estimatedScale: "120 KLD effluent bio-remediation pilot",
      status: "UNDER_REVIEW",
    },
  });

  // Seed Fertilizer JV Shops, Central Wholesale Stock, Per-Shop Stock & Billing Invoices
  const shop1 = await prisma.fertilizerJvShop.upsert({
    where: { shopCode: "JV-CBE-01" },
    update: {},
    create: {
      shopCode: "JV-CBE-01",
      shopName: "Karamadai Sakthi JV Agro Kendra",
      ownerName: "R. Prakash",
      phoneWhatsapp: "9442253025",
      district: "Coimbatore",
      address: "Mettupalayam Main Rd, Karamadai - 641104",
      gstin: "33AABCS1122K1Z4",
      fcoLicenseNo: "TN-FCO-CBE-2025-104",
      jvType: "JOINT_VENTURE",
      jvMarginPct: 12.5,
      creditLimitPaise: BigInt(25000000), // ₹2,50,000
    },
  });

  const shop2 = await prisma.fertilizerJvShop.upsert({
    where: { shopCode: "JV-ERD-02" },
    update: {},
    create: {
      shopCode: "JV-ERD-02",
      shopName: "Erode Green Soil Partner Depot",
      ownerName: "S. Velmurugan",
      phoneWhatsapp: "9842266666",
      district: "Erode",
      address: "Bhavani Road, Erode - 638001",
      gstin: "33AAECE2233M1Z9",
      fcoLicenseNo: "TN-FCO-ERD-2024-882",
      jvType: "FRANCHISE",
      jvMarginPct: 10.0,
      creditLimitPaise: BigInt(18000000), // ₹1,80,000
    },
  });

  const shop3 = await prisma.fertilizerJvShop.upsert({
    where: { shopCode: "JV-POL-03" },
    update: {},
    create: {
      shopCode: "JV-POL-03",
      shopName: "Pollachi Coconut & Bio Mart",
      ownerName: "M. Arumugam",
      phoneWhatsapp: "9842277777",
      district: "Coimbatore",
      address: "Udumalpet Road, Pollachi - 642001",
      gstin: "33AAACP7788L1Z1",
      fcoLicenseNo: "TN-FCO-POL-2025-319",
      jvType: "WHOLESALE_DEALER",
      jvMarginPct: 8.5,
      creditLimitPaise: BigInt(15000000), // ₹1,50,000
      creditPaused: true,
    },
  });

  const neemProd = await prisma.product.findUnique({ where: { sku: "SAC-BIO-003" } });
  const potashProd = await prisma.product.findUnique({ where: { sku: "SAC-BIO-005" } });
  const gypsumProd = await prisma.product.findUnique({ where: { sku: "SAC-MIN-001" } });

  if (neemProd && potashProd && gypsumProd && verminProd) {
    await prisma.wholesaleFertilizerStock.upsert({
      where: { productId_batchNo: { productId: neemProd.id, batchNo: "NCK-26K-405" } },
      update: {},
      create: {
        productId: neemProd.id,
        batchNo: "NCK-26K-405",
        expiryDate: new Date("2028-06-30"),
        unitType: "BAG_50KG",
        totalReceivedQty: 600,
        availableWholesaleQty: 420,
        wholesaleRatePaise: BigInt(135000), // ₹1,350 per 50kg bag
      },
    });

    await prisma.wholesaleFertilizerStock.upsert({
      where: { productId_batchNo: { productId: gypsumProd.id, batchNo: "GYP-26K-101" } },
      update: {},
      create: {
        productId: gypsumProd.id,
        batchNo: "GYP-26K-101",
        expiryDate: new Date("2029-12-31"),
        unitType: "BAG_50KG",
        totalReceivedQty: 1000,
        availableWholesaleQty: 740,
        wholesaleRatePaise: BigInt(32000), // ₹320 per 50kg bag
      },
    });

    await prisma.wholesaleFertilizerStock.upsert({
      where: { productId_batchNo: { productId: potashProd.id, batchNo: "BPK-26K-211" } },
      update: {},
      create: {
        productId: potashProd.id,
        batchNo: "BPK-26K-211",
        expiryDate: new Date("2027-11-30"),
        unitType: "LITER_CAN",
        totalReceivedQty: 300,
        availableWholesaleQty: 185,
        wholesaleRatePaise: BigInt(125000), // ₹1,250 per 5L can
      },
    });

    await prisma.wholesaleFertilizerStock.upsert({
      where: { productId_batchNo: { productId: verminProd.id, batchNo: "VMT-26K-108" } },
      update: {},
      create: {
        productId: verminProd.id,
        batchNo: "VMT-26K-108",
        expiryDate: new Date("2027-12-31"),
        unitType: "BAG_50KG",
        totalReceivedQty: 500,
        availableWholesaleQty: 310,
        wholesaleRatePaise: BigInt(78000), // ₹780 per 50kg bag
      },
    });

    // Per-Shop Live Stocks (with low-stock cells < 20 bags for reorder alerts)
    const shopStockSeeds = [
      { shopId: shop1.id, productId: neemProd.id, batchNo: "NCK-26K-405", availableQty: 45, reorderLevel: 20 },
      { shopId: shop1.id, productId: gypsumProd.id, batchNo: "GYP-26K-101", availableQty: 14, reorderLevel: 25 },
      { shopId: shop1.id, productId: potashProd.id, batchNo: "BPK-26K-211", availableQty: 28, reorderLevel: 15 },
      { shopId: shop2.id, productId: neemProd.id, batchNo: "NCK-26K-405", availableQty: 12, reorderLevel: 20 },
      { shopId: shop2.id, productId: gypsumProd.id, batchNo: "GYP-26K-101", availableQty: 90, reorderLevel: 25 },
      { shopId: shop2.id, productId: verminProd.id, batchNo: "VMT-26K-108", availableQty: 8, reorderLevel: 20 },
      { shopId: shop3.id, productId: neemProd.id, batchNo: "NCK-26K-405", availableQty: 32, reorderLevel: 20 },
      { shopId: shop3.id, productId: potashProd.id, batchNo: "BPK-26K-211", availableQty: 6, reorderLevel: 15 },
    ];
    for (const s of shopStockSeeds) {
      await prisma.shopFertilizerStock.upsert({
        where: { shopId_productId_batchNo: { shopId: s.shopId, productId: s.productId, batchNo: s.batchNo } },
        update: {},
        create: { ...s, lastRestockedAt: new Date("2026-12-22") },
      });
    }
  }

  // Seed Billing Invoices & Follow-Ups
  const today = new Date();
  const daysFromNow = (d: number) => new Date(today.getTime() + d * 86400000);

  await prisma.billingInvoice.upsert({
    where: { invoiceNo: "SAC-2026-00841" },
    update: {},
    create: {
      invoiceNo: "SAC-2026-00841",
      buyerType: "JV_SHOP",
      shopId: shop1.id,
      totalAmountPaise: BigInt(6750000), // ₹67,500
      amountPaidPaise: BigInt(3000000),  // ₹30,000 paid
      amountDuePaise: BigInt(3750000),   // ₹37,500 due
      paymentStatus: "PARTIALLY_PAID",
      dueDate: daysFromNow(3),
      razorpayPaymentLinkId: "plink_sac_00841",
      razorpayPaymentLinkUrl: "https://rzp.io/i/sac00841",
      autoFollowupEnabled: true,
    },
  });

  const invOverdue2d = await prisma.billingInvoice.upsert({
    where: { invoiceNo: "SAC-2026-00838" },
    update: {},
    create: {
      invoiceNo: "SAC-2026-00838",
      buyerType: "JV_SHOP",
      shopId: shop2.id,
      totalAmountPaise: BigInt(4800000), // ₹48,000
      amountPaidPaise: BigInt(0),
      amountDuePaise: BigInt(4800000),
      paymentStatus: "OVERDUE",
      dueDate: daysFromNow(-3),
      razorpayPaymentLinkId: "plink_sac_00838",
      razorpayPaymentLinkUrl: "https://rzp.io/i/sac00838",
      autoFollowupEnabled: true,
    },
  });

  await prisma.billingInvoice.upsert({
    where: { invoiceNo: "SAC-2026-00825" },
    update: {},
    create: {
      invoiceNo: "SAC-2026-00825",
      buyerType: "JV_SHOP",
      shopId: shop3.id,
      totalAmountPaise: BigInt(8200000), // ₹82,000
      amountPaidPaise: BigInt(2000000),
      amountDuePaise: BigInt(6200000),
      paymentStatus: "OVERDUE",
      dueDate: daysFromNow(-8),
      razorpayPaymentLinkId: "plink_sac_00825",
      razorpayPaymentLinkUrl: "https://rzp.io/i/sac00825",
      autoFollowupEnabled: true,
    },
  });

  await prisma.billingInvoice.upsert({
    where: { invoiceNo: "SAC-2026-00845" },
    update: {},
    create: {
      invoiceNo: "SAC-2026-00845",
      buyerType: "FARMER",
      userId: farmer1.id,
      totalAmountPaise: BigInt(249000), // ₹2,490
      amountPaidPaise: BigInt(249000),
      amountDuePaise: BigInt(0),
      paymentStatus: "PAID",
      dueDate: daysFromNow(-1),
      autoFollowupEnabled: false,
    },
  });

  const existingFollowupCount = await prisma.paymentFollowup.count({
    where: { invoiceId: invOverdue2d.id },
  });
  if (existingFollowupCount === 0) {
    await prisma.paymentFollowup.createMany({
      data: [
        {
          invoiceId: invOverdue2d.id,
          channel: "WHATSAPP_LINK",
          triggerStage: "DUE_TODAY",
          status: "DELIVERED",
          outcome: "LINK_SENT",
          callSummary: "WhatsApp Utility payment link sent for ₹48,000.",
        },
        {
          invoiceId: invOverdue2d.id,
          channel: "AI_VOICE_CALL",
          triggerStage: "OVERDUE_2D",
          status: "ANSWERED",
          outcome: "PROMISED_DATE",
          callSummary:
            "Sarvam AI Tamil call: Owner S. Velmurugan confirmed UPI transfer of ₹25,000 within 48 hours and requested fresh WhatsApp link.",
        },
      ],
    });
  }

  console.log("Seeded unified Sakthi Agri Clinic Storefront + Admin + Soil Lab + Billing + JV Wholesale data.");
}

seed()
  .catch((e) => {
    console.error("Seed error:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
