"use client";

import { FormEvent, useState } from "react";
import { SectionCard } from "@/components/section-card";
import { readSession } from "@/lib/auth-storage";
import { apiRequest } from "@/lib/api";

export function WithdrawShell() {
  const [asset, setAsset] = useState("PKR");
  const [amount, setAmount] = useState("");
  const [destination, setDestination] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const session = readSession();
    setMessage("");
    setError("");

    if (!session) {
      setError("Please login again to submit a withdrawal request.");
      return;
    }

    try {
      await apiRequest("/api/wallet-requests", {
        method: "POST",
        body: {
          userId: session.user.id,
          fullName: session.user.fullName,
          kind: "withdraw",
          asset,
          amount,
          method: "",
          reference: "",
          destination,
        },
      });

      setMessage(
        "Withdrawal request submitted. It will move into admin review and payout processing."
      );
      setAmount("");
      setDestination("");
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : "Withdrawal request could not be submitted."
      );
    }
  }

  return (
    <main className="min-h-screen bg-[linear-gradient(180deg,_#07131f_0%,_#0f2438_100%)] px-6 py-10 text-white md:px-10">
      <div className="mx-auto grid w-full max-w-6xl gap-6 lg:grid-cols-[0.95fr_1.05fr]">
        <SectionCard eyebrow="Withdraw request" title="Move funds out safely">
          <form className="space-y-4" onSubmit={handleSubmit}>
            <label className="block">
              <span className="mb-2 block text-sm text-slate-300">Asset</span>
              <select
                className="w-full rounded-2xl border border-white/10 bg-slate-950/55 px-4 py-3 text-white outline-none focus:border-amber-300"
                value={asset}
                onChange={(event) => setAsset(event.target.value)}
              >
                <option>PKR</option>
                <option>USDT</option>
                <option>BTC</option>
              </select>
            </label>
            <label className="block">
              <span className="mb-2 block text-sm text-slate-300">Amount</span>
              <input
                className="w-full rounded-2xl border border-white/10 bg-slate-950/55 px-4 py-3 text-white outline-none focus:border-amber-300"
                placeholder="15000"
                value={amount}
                onChange={(event) => setAmount(event.target.value)}
              />
            </label>
            <label className="block">
              <span className="mb-2 block text-sm text-slate-300">
                Destination account or wallet
              </span>
              <textarea
                className="min-h-28 w-full rounded-2xl border border-white/10 bg-slate-950/55 px-4 py-3 text-white outline-none focus:border-amber-300"
                placeholder="Bank account title, IBAN, or crypto wallet address"
                value={destination}
                onChange={(event) => setDestination(event.target.value)}
              />
            </label>
            <button
              className="w-full rounded-2xl bg-amber-400 px-4 py-3 text-sm font-semibold text-slate-950"
              type="submit"
            >
              Submit withdrawal request
            </button>
          </form>
          {message ? (
            <p className="mt-4 rounded-2xl border border-emerald-400/30 bg-emerald-400/10 px-4 py-3 text-sm text-emerald-200">
              {message}
            </p>
          ) : null}
          {error ? (
            <p className="mt-4 rounded-2xl border border-rose-400/30 bg-rose-400/10 px-4 py-3 text-sm text-rose-200">
              {error}
            </p>
          ) : null}
        </SectionCard>

        <SectionCard eyebrow="Controls" title="Withdrawal protection">
          <div className="space-y-3">
            {[
              "Review wallet balance before requesting a payout.",
              "Make sure destination details are exact and complete.",
              "Admin can manually review large or risky withdrawals.",
              "Completed withdrawals should appear in wallet history.",
            ].map((step, index) => (
              <div
                key={step}
                className="flex items-center gap-4 rounded-2xl border border-white/10 bg-slate-950/45 px-4 py-4"
              >
                <div className="flex h-9 w-9 items-center justify-center rounded-full bg-amber-400 font-semibold text-slate-950">
                  {index + 1}
                </div>
                <p className="text-sm text-slate-200">{step}</p>
              </div>
            ))}
          </div>
        </SectionCard>
      </div>
    </main>
  );
}
