"use client";

import Script from "next/script";
import { useEffect, useState } from "react";
import { formatINR } from "@/lib/utils";

type Checkout = {
  mode: "sandbox" | "production";
  status: string;
  session?: string | null;
  rentAmount: number;
  billingDay: number;
  property: string;
};

type CashfreeWindow = Window & {
  Cashfree?: (options: { mode: Checkout["mode"] }) => {
    subscriptionsCheckout(options: {
      subsSessionId: string;
      redirectTarget: "_self";
    }): Promise<{ error?: { message?: string } }>;
  };
};

export default function RentAutopayCheckout() {
  const [checkout, setCheckout] = useState<Checkout>();
  const [error, setError] = useState<string>();
  const [loading, setLoading] = useState(true);
  const [ready, setReady] = useState(false);
  const [opening, setOpening] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    async function loadInvitation() {
      const invite = new URLSearchParams(window.location.hash.slice(1)).get("invite");
      if (!invite) return;
      const base = process.env.NEXT_PUBLIC_API_URL || "/api/v1";
      const response = await fetch(base + "/rent/autopay/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token: invite }),
        referrerPolicy: "no-referrer",
        cache: "no-store",
        signal: controller.signal,
      });
      if (!response.ok) throw new Error("This AutoPay invitation is unavailable. Contact your property manager.");
      const payload = await response.json();
      setCheckout(payload.data ?? payload);
    }
    void loadInvitation().catch((reason: unknown) => {
      if (!controller.signal.aborted) setError(reason instanceof Error ? reason.message : "Unable to load AutoPay.");
    }).finally(() => {
      if (!controller.signal.aborted) setLoading(false);
    });
    return () => controller.abort();
  }, []);

  async function authorize() {
    const cashfree = (window as CashfreeWindow).Cashfree;
    if (!cashfree || !checkout?.session) return;
    setOpening(true);
    setError(undefined);
    try {
      const result = await cashfree({ mode: checkout.mode }).subscriptionsCheckout({
        subsSessionId: checkout.session,
        redirectTarget: "_self",
      });
      if (result?.error) setError(result.error.message ?? "Cashfree could not open checkout.");
    } catch {
      setError("Cashfree could not open checkout. Try again.");
    } finally {
      setOpening(false);
    }
  }

  return <main className="mx-auto mt-14 max-w-md px-4">
    <div className="workspace-card space-y-4 p-6">
      <h1 className="text-2xl font-semibold">Authorize rent AutoPay</h1>
      {loading && <p role="status">Loading your invitation…</p>}
      {error && <p role="alert" className="text-sm text-rose-700">{error}</p>}
      {checkout && <>
        <p>{checkout.property}</p>
        <p className="text-sm text-slate-600">{formatINR(checkout.rentAmount)} per month · Billing day {checkout.billingDay}</p>
        {checkout.session
          ? <button className="workspace-button primary" onClick={() => void authorize()} disabled={!ready || opening}>{opening ? "Opening Cashfree…" : "Continue to Cashfree"}</button>
          : <p role="status">Mandate status {checkout.status.replaceAll("_", " ").toLowerCase()}</p>}
      </>}
      {!checkout && !loading && !error &&
        <p>Open your original invitation to check your mandate status. Your property manager can also confirm the status.</p>}
    </div>
    {checkout?.session && <Script src="https://sdk.cashfree.com/js/v3/cashfree.js" onReady={() => setReady(true)}
      onError={() => setError("Cashfree checkout could not load. Refresh this page to try again.")} />}
  </main>;
}
