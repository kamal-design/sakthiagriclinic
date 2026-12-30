import Link from "next/link";
import { ArrowLeft, MessageCircle, PhoneCall } from "lucide-react";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function AdminBillingFollowupsPage() {
  const logs = await prisma.paymentFollowup.findMany({
    orderBy: { executedAt: "desc" },
    include: {
      invoice: {
        include: { shop: true, user: true },
      },
    },
  });

  return (
    <div className="space-y-6">
      <Link
        href="/admin/billing"
        className="inline-flex items-center gap-1.5 text-sm font-bold text-forest hover:underline"
      >
        <ArrowLeft className="h-4 w-4" />
        <span>Back to Billing & Collections</span>
      </Link>

      <header>
        <h1 className="text-2xl font-bold text-ink">
          Automated WhatsApp & Sarvam AI Voice Call Logs
        </h1>
        <p className="text-sm text-ink-soft">
          Audit trail of every reminder, AI Tamil/English call transcript, and Razorpay webhook auto-stop event (polite window: 10:00 AM – 6:00 PM IST).
        </p>
      </header>

      <div className="space-y-3">
        {logs.map((log) => (
          <div
            key={log.id}
            className="rounded-xl border border-line bg-surface p-4 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between"
          >
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2 text-xs font-bold">
                <span className="inline-flex items-center gap-1 rounded bg-canopy px-2 py-0.5 text-white">
                  {log.channel === "AI_VOICE_CALL" ? (
                    <PhoneCall className="h-3 w-3" />
                  ) : (
                    <MessageCircle className="h-3 w-3" />
                  )}
                  {log.channel}
                </span>
                <span className="rounded bg-mint-tint px-2 py-0.5 text-safe">
                  {log.triggerStage}
                </span>
                <span className="text-ink-muted">
                  Invoice {log.invoice.invoiceNo} •{" "}
                  {log.invoice.shop?.shopName || log.invoice.user?.fullName || "Buyer"}
                </span>
              </div>
              <p className="text-sm text-ink">{log.callSummary}</p>
            </div>

            <div className="text-right shrink-0 text-xs">
              <div className="font-bold text-forest">
                {log.status} • {log.outcome || "LOGGED"}
              </div>
              <div className="text-ink-muted">{log.executedAt.toLocaleString()}</div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
