"use client";

import React, { useState } from "react";
import { Link } from "@/i18n/navigation";
import { Minus, Plus, ShoppingBag, Trash2, Truck } from "lucide-react";
import { useApp } from "@/components/providers/AppProviders";
import { buildWhatsAppUrl, formatINR } from "@/lib/config";
import { MrpGstSummary } from "@/components/commerce/MrpGstSummary";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { ActionButton } from "@/components/ui/ActionButton";

const SHIPPING_LABELS: Record<string, string> = {
  PARCEL: "Standard Surface Parcel (2–5 days)",
  COOL_DG_SURFACE: "Cool-Pack Carrier — Protects Live Microbials (2–5 days)",
  LORRY_PARCEL: "Tamil Nadu Lorry Parcel / Bulk Sack (3–7 days)",
  NURSERY_PICKUP: "Karamadai SAB Nursery Pickup",
};

export default function CheckoutPage() {
  const { lang, cart, updateQty, removeFromCart, clearCart } = useApp();
  const [customerName, setCustomerName] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [stateMode, setStateMode] = useState<"TN" | "OTHER">("TN");
  const [gstin, setGstin] = useState("");
  const [paymentMode, setPaymentMode] = useState<"UPI" | "COD">("UPI");
  const [whatsappOptIn, setWhatsappOptIn] = useState(true);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [orderResult, setOrderResult] = useState<{
    orderId: string;
    paymentStatus: string;
    razorpayOrderId: string | null;
  } | null>(null);

  const groupedByShipping = cart.reduce<Record<string, typeof cart>>(
    (acc, item) => {
      const key = item.product.shippingClass;
      if (!acc[key]) acc[key] = [];
      acc[key].push(item);
      return acc;
    },
    {}
  );

  const handlePlaceOrder = async () => {
    setErrorMsg(null);
    setLoading(true);
    try {
      const idempotencyKey = `sac_${Date.now()}_${Math.random()
        .toString(36)
        .slice(2, 10)}`;

      const res = await fetch("/api/payments/create-order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          idempotencyKey,
          buyerName: customerName,
          buyerWhatsapp: phone,
          deliveryAddress: address,
          deliveryStateCode: stateMode === "TN" ? "TN" : "KA",
          buyerGstin: gstin,
          paymentMode,
          whatsappOptIn,
          items: cart.map((i) => ({
            sku: i.product.sku,
            packId: i.pack.id,
            quantity: i.quantity,
          })),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.reason || data.error || "Please verify your details.");
        setLoading(false);
        return;
      }

      setOrderResult({
        orderId: data.orderId,
        paymentStatus: data.paymentStatus,
        razorpayOrderId: data.razorpayOrderId,
      });
      clearCart();
    } catch {
      setErrorMsg("Network error. Please retry or order via WhatsApp.");
    } finally {
      setLoading(false);
    }
  };

  if (orderResult) {
    return (
      <div className="mx-auto max-w-2xl rounded-2xl border-2 border-safe bg-mint-tint p-6 space-y-4">
        <StatusBadge
          variant="safe"
          iconType="check"
          label={`Status: ${orderResult.paymentStatus}`}
        />
        <h1 className="text-2xl font-bold text-ink">
          Order ID: <span className="text-forest">{orderResult.orderId}</span>
        </h1>
        {orderResult.razorpayOrderId && (
          <p className="text-xs font-semibold text-ink-muted">
            Razorpay Intent Ref: {orderResult.razorpayOrderId} (Reconciled via server webhook even if 4G drops)
          </p>
        )}
        <p className="text-sm text-ink-soft">
          Payment Mode: <strong>{paymentMode}</strong> • Dispatched from Karamadai, Coimbatore.
        </p>
        <div className="flex flex-col gap-3 sm:flex-row">
          <a
            href={buildWhatsAppUrl(
              `Vanakkam Sakthi Agri Clinic, confirming Order ${orderResult.orderId} (${paymentMode}) for ${customerName}, ${phone}. Address: ${address}`
            )}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-12 flex-1 items-center justify-center rounded-lg bg-whatsapp px-5 font-bold text-white"
          >
            Confirm & Track on WhatsApp
          </a>
          <Link
            href="/orders"
            className="inline-flex min-h-12 items-center justify-center rounded-lg border-2 border-forest bg-surface px-5 font-bold text-forest"
          >
            View Orders
          </Link>
        </div>
      </div>
    );
  }

  if (cart.length === 0) {
    return (
      <div className="mx-auto max-w-xl rounded-2xl border border-line bg-surface p-8 text-center space-y-4">
        <ShoppingBag className="mx-auto h-12 w-12 text-ink-muted" />
        <h1 className="text-2xl font-bold text-ink">
          {lang === "en" ? "Your cart is empty" : "உங்கள் கூடை காலியாக உள்ளது"}
        </h1>
        <p className="text-sm text-ink-soft">
          {lang === "en"
            ? "Browse our Bio-First store for FCO-verified inputs, kits, 0% GST seeds, and prepaid soil lab kits."
            : "FCO சான்று பெற்ற உயிர் இடுபொருட்கள் மற்றும் மண் பரிசோதனை கிட்டை தேர்ந்தெடுக்கவும்."}
        </p>
        <Link
          href="/shop"
          className="inline-flex min-h-12 items-center rounded-lg bg-forest px-6 font-bold text-white hover:bg-forest-hover"
        >
          {lang === "en" ? "Go to Input Store" : "கடைக்கு செல்லவும்"}
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-ink sm:text-3xl">
        {lang === "en"
          ? "Cart, Shipping Router & GST 2.0 Checkout"
          : "கூடை & வெளிப்படையான GST 2.0 கணக்கு"}
      </h1>

      {errorMsg && (
        <div className="rounded-xl border border-danger bg-red-tint p-4 text-sm font-bold text-danger">
          {errorMsg}
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-12">
        <div className="lg:col-span-7 space-y-4">
          {Object.entries(groupedByShipping).map(([shipClass, items]) => (
            <section
              key={shipClass}
              className="rounded-xl border border-line bg-surface p-4 space-y-3"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line pb-2.5">
                <div className="flex items-center gap-2 text-sm font-bold text-info">
                  <Truck className="h-4 w-4 shrink-0" />
                  <span>{SHIPPING_LABELS[shipClass] ?? shipClass}</span>
                </div>
                <StatusBadge variant="info" label="Compliant Carrier" />
              </div>

              {items.map((item) => (
                <div
                  key={`${item.product.id}-${item.pack.id}`}
                  className="flex flex-col gap-3 border-b border-line pb-3 last:border-b-0 last:pb-0 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="flex items-center gap-3">
                    <span className="flex h-14 w-14 items-center justify-center rounded-lg border border-line bg-subtle text-3xl">
                      {item.product.emojiIcon}
                    </span>
                    <div>
                      <div className="font-bold text-ink">
                        {lang === "en"
                          ? item.product.name.en
                          : item.product.name.ta}
                      </div>
                      <div className="text-xs font-semibold text-ink-soft">
                        {item.pack.label} • HSN {item.product.hsnCode} • GST{" "}
                        {item.product.gstSlab}%
                      </div>
                      <div className="text-sm font-bold text-forest">
                        {formatINR(item.pack.price)} each
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        updateQty(
                          item.product.id,
                          item.pack.id,
                          item.quantity - 1
                        )
                      }
                      className="flex min-h-11 min-w-11 items-center justify-center rounded-lg border border-line-strong bg-subtle"
                      aria-label="Decrease quantity"
                    >
                      <Minus className="h-4 w-4" />
                    </button>
                    <span className="min-w-8 text-center text-base font-bold">
                      {item.quantity}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        updateQty(
                          item.product.id,
                          item.pack.id,
                          item.quantity + 1
                        )
                      }
                      className="flex min-h-11 min-w-11 items-center justify-center rounded-lg border border-line-strong bg-subtle"
                      aria-label="Increase quantity"
                    >
                      <Plus className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        removeFromCart(item.product.id, item.pack.id)
                      }
                      className="ml-1 flex min-h-11 min-w-11 items-center justify-center rounded-lg border border-danger/30 bg-red-tint text-danger"
                      aria-label="Remove item"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ))}
            </section>
          ))}

          <section className="rounded-xl border border-line bg-surface p-5 space-y-4">
            <h2 className="text-lg font-bold text-ink">
              {lang === "en" ? "Delivery Details" : "டெலிவரி முகவரி"}
            </h2>
            <div className="grid gap-3 sm:grid-cols-2">
              <input
                type="text"
                placeholder="Full Name *"
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                className="min-h-12 w-full rounded-lg border-2 border-line-strong px-3 text-base"
              />
              <input
                type="tel"
                maxLength={10}
                placeholder="10-digit WhatsApp Mobile (6–9) *"
                value={phone}
                onChange={(e) => setPhone(e.target.value.replace(/\D/g, ""))}
                className="min-h-12 w-full rounded-lg border-2 border-line-strong px-3 text-base"
              />
            </div>
            <textarea
              rows={2}
              placeholder="Village / Town, District, Pincode *"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              className="w-full rounded-lg border-2 border-line-strong p-3 text-base"
            />
            <div className="flex gap-2">
              {(["UPI", "COD"] as const).map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => setPaymentMode(m)}
                  className={`min-h-12 flex-1 rounded-lg border-2 text-sm font-bold ${
                    paymentMode === m
                      ? "border-forest bg-mint-tint text-forest"
                      : "border-line bg-subtle text-ink-soft"
                  }`}
                >
                  {m === "UPI" ? "Razorpay UPI / Cards" : "Cash on Delivery (COD)"}
                </button>
              ))}
            </div>

            <label className="flex items-start gap-2.5 rounded-lg border border-line bg-subtle p-3 text-sm font-medium text-ink">
              <input
                type="checkbox"
                checked={whatsappOptIn}
                onChange={(e) => setWhatsappOptIn(e.target.checked)}
                className="mt-1 h-4 w-4 accent-forest"
              />
              <span>
                {lang === "en"
                  ? "Send GST invoice PDF & parcel tracking via WhatsApp Utility alerts."
                  : "GST ரசீது & பார்சல் விவரங்களை வாட்ஸ்அப் வழியாக அனுப்ப சம்மதிக்கிறேன்."}
              </span>
            </label>
          </section>
        </div>

        <div className="lg:col-span-5 space-y-4">
          <MrpGstSummary
            items={cart}
            state={stateMode}
            onStateChange={setStateMode}
            gstin={gstin}
            onGstinChange={setGstin}
          />

          <ActionButton
            variant="forest"
            fullWidth
            loading={loading}
            disabled={
              !customerName.trim() ||
              !/^[6-9]\d{9}$/.test(phone) ||
              address.trim().length < 6
            }
            onClick={handlePlaceOrder}
          >
            {lang === "en"
              ? `Place Order (${paymentMode})`
              : `ஆர்டர் உறுதி செய்க (${paymentMode})`}
          </ActionButton>
        </div>
      </div>
    </div>
  );
}
