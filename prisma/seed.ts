import { PrismaClient, CheckoutMode, RegType, ShippingClass } from "@prisma/client";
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

  console.log("Seeded cleaned Sakthi Agri Clinic legacy content into PostgreSQL.");
}

seed()
  .catch((e) => {
    console.error("Seed error:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
