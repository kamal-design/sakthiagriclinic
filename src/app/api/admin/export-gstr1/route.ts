import { NextResponse } from "next/server";
import { getServerSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

/**
 * One-Click GSTR-1 Monthly Tax CSV Export (SUPER_ADMIN only)
 */
export async function GET() {
  const session = await getServerSession();
  if (!session || session.role !== "SUPER_ADMIN") {
    return NextResponse.json({ error: "SUPER_ADMIN required" }, { status: 403 });
  }

  const orders = await prisma.order.findMany({
    orderBy: { createdAt: "desc" },
    include: {
      items: {
        include: {
          product: { select: { sku: true, nameEn: true, gstRate: true } },
        },
      },
    },
  });

  const headers = [
    "Order ID",
    "Date",
    "Buyer Name",
    "Buyer GSTIN",
    "Place of Supply",
    "Payment Status",
    "SKU",
    "Product",
    "HSN",
    "GST Slab %",
    "Quantity",
    "Taxable Value (INR)",
    "CGST (INR)",
    "SGST (INR)",
    "IGST (INR)",
    "Line Total (INR)",
  ];

  const rows: string[] = [headers.join(",")];

  for (const ord of orders) {
    for (const item of ord.items) {
      const taxable = (item.lineTaxablePaise / 100).toFixed(2);
      const cgst = (item.cgstPaise / 100).toFixed(2);
      const sgst = (item.sgstPaise / 100).toFixed(2);
      const igst = (item.igstPaise / 100).toFixed(2);
      const total = (
        (item.lineTaxablePaise + item.cgstPaise + item.sgstPaise + item.igstPaise) /
        100
      ).toFixed(2);

      const vals = [
        ord.id,
        ord.createdAt.toISOString().slice(0, 10),
        `"${ord.buyerName.replace(/"/g, '""')}"`,
        ord.buyerGstin || "B2C-UNREGISTERED",
        ord.deliveryState,
        ord.paymentStatus,
        item.product.sku,
        `"${item.product.nameEn.replace(/"/g, '""')}"`,
        item.lineHsn,
        String(item.product.gstRate),
        String(item.quantity),
        taxable,
        cgst,
        sgst,
        igst,
        total,
      ];
      rows.push(vals.join(","));
    }
  }

  return new NextResponse(rows.join("\n"), {
    status: 200,
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": 'attachment; filename="sakthi-gstr1-export.csv"',
    },
  });
}
