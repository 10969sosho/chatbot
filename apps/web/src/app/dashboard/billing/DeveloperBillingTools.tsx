"use client";

import { useState } from "react";

export function DeveloperBillingTools({ userId }: { userId: string }) {
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState("");

  async function simulatePay(plan: "BASIC" | "PRO") {
    setLoading(true);
    setMsg("");

    try {
      const secret = "dev_mock_secret"; // Hardcoded for local dev convenience
      const payload = JSON.stringify({
        id: "evt_" + Math.random().toString(36).substr(2, 9),
        userId,
        plan,
        amount: plan === "BASIC" ? 100000 : 200000,
        currency: "idr",
      });

      // Browser-side HMAC (Web Crypto API is async, using simple implementation or import)
      // Since 'crypto' module is node-only, we need a different approach or server action.
      // Actually, easier: call a server action that calls the webhook? 
      // Or just use a simple fetch to a helper API?
      // Let's use a server action to keep secrets safe even in dev tools.
      
      const res = await fetch("/api/webhooks/mock", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-mock-signature": await hmacSha256(payload, secret),
        },
        body: payload,
      });

      if (!res.ok) throw new Error(await res.text());
      setMsg(`✅ Success: Activated ${plan}`);
      window.location.reload();
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : String(err);
      setMsg(`❌ Error: ${message}`);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="rounded-2xl border-2 border-dashed border-yellow-400 bg-yellow-50 p-6">
      <h3 className="text-sm font-bold text-yellow-800 uppercase tracking-wider">⚡ Developer Tools (Localhost Only)</h3>
      <p className="mt-1 text-sm text-yellow-700">Simulasi webhook payment tanpa Stripe.</p>
      
      <div className="mt-4 flex gap-2">
        <button
          onClick={() => simulatePay("BASIC")}
          disabled={loading}
          className="rounded bg-yellow-200 px-3 py-1 text-xs font-semibold text-yellow-800 hover:bg-yellow-300 disabled:opacity-50"
        >
          {loading ? "..." : "Simulate Pay BASIC"}
        </button>
        <button
          onClick={() => simulatePay("PRO")}
          disabled={loading}
          className="rounded bg-yellow-200 px-3 py-1 text-xs font-semibold text-yellow-800 hover:bg-yellow-300 disabled:opacity-50"
        >
          {loading ? "..." : "Simulate Pay PRO"}
        </button>
      </div>
      {msg && <div className="mt-2 text-xs font-medium">{msg}</div>}
    </div>
  );
}

async function hmacSha256(message: string, secret: string) {
  const enc = new TextEncoder();
  const key = await window.crypto.subtle.importKey(
    "raw",
    enc.encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"]
  );
  const signature = await window.crypto.subtle.sign("HMAC", key, enc.encode(message));
  return Array.from(new Uint8Array(signature))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}
