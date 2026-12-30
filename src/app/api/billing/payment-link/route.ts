import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession();
    const cronSecret = process.env.CRON_SECRET;
    const authHeader = req.headers.get("authorization");
    const isStaff =
      session && (session.role === "SUPER_ADMIN" || session.role === "DISPATCHER");
    const isCron = Boolean(cronSecret && authHeader === `Bearer ${cronSecret}`);

    if (!isStaff && !isCron) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { invoiceId } = await req.json();
    if (!invoiceId) {
      return NextResponse.json({ error: "invoiceId is required" }, { status: 400 });
    }

    const invoice = await prisma.billingInvoice.findUnique({
      where: { id: invoiceId },
      include: { shop: true, user: true },
    });

    if (!invoice) {
      return NextResponse.json({ error: "Invoice not found" }, { status: 404 });
    }
    if (invoice.paymentStatus === "PAID" || Number(invoice.amountDuePaise) <= 0) {
      return NextResponse.json({ error: "Invoice is already paid" }, { status: 400 });
    }

    const buyerName =
      invoice.shop?.ownerName || invoice.user?.fullName || "Sakthi Customer";
    const buyerPhone =
      invoice.shop?.phoneWhatsapp || invoice.user?.phoneWhatsapp || "9442253021";
    const buyerEmail = invoice.user?.email || null;

    const keyId = process.env.RAZORPAY_KEY_ID;
    const keySecret = process.env.RAZORPAY_KEY_SECRET;

    if (!keyId || !keySecret) {
      // Local dev fallback when Razorpay live credentials are not configured yet
      const slug = invoice.invoiceNo.toLowerCase().replace(/[^a-z0-9]/g, "");
      const linkId = invoice.razorpayPaymentLinkId || `plink_${slug}`;
      const shortUrl = invoice.razorpayPaymentLinkUrl || `https://rzp.io/i/${slug}`;

      await prisma.billingInvoice.update({
        where: { id: invoice.id },
        data: {
          razorpayPaymentLinkId: linkId,
          razorpayPaymentLinkUrl: shortUrl,
        },
      });

      return NextResponse.json({
        paymentLinkId: linkId,
        shortUrl,
        mode: "SANDBOX_FALLBACK",
      });
    }

    const auth = Buffer.from(`${keyId}:${keySecret}`).toString("base64");
    const rzpRes = await fetch("https://api.razorpay.com/v1/payment_links", {
      method: "POST",
      headers: {
        Authorization: `Basic ${auth}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        amount: Number(invoice.amountDuePaise),
        currency: "INR",
        accept_partial: true,
        first_min_partial_amount: Math.min(10000, Number(invoice.amountDuePaise)),
        reference_id: invoice.invoiceNo,
        description: `Sakthi Agri Clinic Invoice ${invoice.invoiceNo}`,
        customer: {
          name: buyerName,
          contact: buyerPhone.startsWith("+") ? buyerPhone : `+91${buyerPhone}`,
          ...(buyerEmail ? { email: buyerEmail } : {}),
        },
        notify: { sms: true, email: Boolean(buyerEmail) },
        reminder_enable: true,
        notes: { invoice_id: invoice.id, invoice_no: invoice.invoiceNo },
      }),
    });

    const linkData = await rzpRes.json();
    if (!rzpRes.ok) {
      return NextResponse.json(
        { error: "Razorpay error", details: linkData },
        { status: 502 }
      );
    }

    await prisma.billingInvoice.update({
      where: { id: invoice.id },
      data: {
        razorpayPaymentLinkId: linkData.id,
        razorpayPaymentLinkUrl: linkData.short_url,
      },
    });

    return NextResponse.json({
      paymentLinkId: linkData.id,
      shortUrl: linkData.short_url,
      mode: "RAZORPAY_LIVE",
    });
  } catch (err) {
    console.error("Create payment link failed:", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
