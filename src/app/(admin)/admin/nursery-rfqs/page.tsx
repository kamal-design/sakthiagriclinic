import { prisma } from "@/lib/prisma";
import { NurseryRfqsClient } from "./NurseryRfqsClient";

export const dynamic = "force-dynamic";

export default async function AdminNurseryRfqsPage() {
  const [bookings, esg] = await Promise.all([
    prisma.nurseryBooking.findMany({
      orderBy: { createdAt: "desc" },
      include: { nursery: { select: { cropEn: true, isForestRestricted: true } } },
    }),
    prisma.esgProposal.findMany({ orderBy: { createdAt: "desc" } }),
  ]);

  return (
    <NurseryRfqsClient
      initialBookings={bookings.map((b) => ({
        id: b.id,
        bookingRef: b.bookingRef,
        cropEn: b.nursery.cropEn,
        isForestRestricted: b.nursery.isForestRestricted,
        farmerName: b.farmerName,
        phoneWhatsapp: b.phoneWhatsapp,
        quantity: b.quantity,
        seasonSlot: b.seasonSlot,
        advancePaid: b.advancePaid,
        status: b.status,
      }))}
      initialEsg={esg}
    />
  );
}
