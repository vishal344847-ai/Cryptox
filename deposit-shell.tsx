"use client";

import { FormEvent, useState } from "react";
import { SectionCard } from "@/components/section-card";
import { readSession } from "@/lib/auth-storage";
import { apiRequest } from "@/lib/api";

export function DepositShell() {
  const [amount, setAmount] = useState("");
  const [method, setMethod] = useState("Bank Transfer");
  const [reference, setReference] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const session = readSession();
    setMessage("");
    setError("");

    if (!session) {
      setError("Please login again to submit a deposit request.");
      return;
    }

    try {
      await apiRequest("/api/wallet-requests", {
        method: "POST",
        body: {
          userId: session.user.id,
          fullName: session.user.fullName,
          kind: "deposit",
          asset: "PKR",
          amount,
          method,
          reference,
          destination: "",
        },
      });

      setMessage(
        "Deposit request submitted. Admin review will confirm your balance update."
      );
      setAmount("");
      setReference("");
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : "Deposit request could not be submitted."
      );
    }
  }

  return (
    <main className="min-h-screen bg-[linear-gradient(180deg,_#07131f_0%,_#0e2437_100%)] px-6 py-10 text-white md:px-10">
      <div className="mx-auto grid w-full max-w-6xl gap-6 lg:grid-cols-[0.95fr_1.05fr]">
        <SectionCard eyebrow="Deposit request" title="Add funds to your wallet">
          <form className="space-y-4" onSubmit={handleSubmit}>
            <label className="block">
              <span className="mb-2 block text-sm text-slate-300">Amount</span>
              <input
                className="w-full rounded-2xl border border-white/10 bg-slate-950/55 px-4 py-3 text-white outline-none focus:border-amber-300"
                placeholder="50000"
                value={amount}
                onChange={(event) => setAmount(event.target.value)}
              />
            </label>
            <label className="block">
              <span className="mb-2 block text-sm text-slate-300">Method</span>
              <select
                className="w-full rounded-2xl border border-white/10 bg-slate-950/55 px-4 py-3 text-white outline-none focus:border-amber-300"
                value={method}
                onChange={(event) => setMethod(event.target.value)}
              >
                <option>Bank Transfer</option>
                <option>JazzCash</option>
                <option>EasyPaisa</option>
              </select>
            </label>
            <label className="block">
              <span className="mb-2 block text-sm text-slate-300">Payment reference</span>
              <textarea
                className="min-h-28 w-full rounded-2xl border border-white/10 bg-slate-950/55 px-4 py-3 text-white outline-none focus:border-amber-300"
                placeholder="Bank transaction id, sender name, or note"
                value={reference}
                onChange={(event) => setReference(event.target.value)}
              />
            </label>
            <button
              className="w-full rounded-2xl bg-amber-400 px-4 py-3 text-sm font-semibold text-slate-950"
              type="submit"
            >
              Submit deposit request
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

        <SectionCard eyebrow="Instructions" title="How deposits are confirmed">
          <div className="space-y-3">
            {[
              "Send funds using one of the supported payment methods.",
              "Submit the exact payment reference in this form.",
              "Admin team reviews and approves the balance update.",
              "Your wallet reflects the deposit after verification.",
            ].map((step, index) => (
              <div
                key={step}
                className="flex items-center gap-4 rounded-2xl border border-white/10 bg-slate-950/45 px-4 py-4"
              >
                <div className="flex h-9 w-9 items-center justify-center rounded-full bg-sky-300 font-semibold text-slate-950">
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
