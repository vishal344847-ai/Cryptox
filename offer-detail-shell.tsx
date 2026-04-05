"use client";

import Link from "next/link";
import { FormEvent, useEffect, useState } from "react";
import { SectionCard } from "@/components/section-card";
import { apiRequest } from "@/lib/api";

type OfferDetail = {
  id: string;
  merchant: string;
  userId: string;
  type: string;
  asset: string;
  price: string;
  limits: string;
  payment: string;
  note: string;
  status: string;
  createdAt: string;
};

export function OfferDetailShell({ offerId }: { offerId: string }) {
  const [offer, setOffer] = useState<OfferDetail | null>(null);
  const [error, setError] = useState("");
  const [tradeStarted, setTradeStarted] = useState(false);
  const [messageInput, setMessageInput] = useState("");
  const [proofNote, setProofNote] = useState("");
  const [disputeRaised, setDisputeRaised] = useState(false);
  const [messages, setMessages] = useState([
    {
      id: "m1",
      sender: "Seller",
      body: "Assalam o Alaikum. Please confirm the amount before sending payment.",
      tone: "seller",
      time: "09:02",
    },
    {
      id: "m2",
      sender: "System",
      body: "Escrow will remain locked until seller confirms the payment.",
      tone: "system",
      time: "09:04",
    },
  ]);

  useEffect(() => {
    void apiRequest(`/api/offers/${offerId}`)
      .then((result) => setOffer(result.offer))
      .catch((requestError) =>
        setError(
          requestError instanceof Error
            ? requestError.message
            : "Offer could not be loaded."
        )
      );
  }, [offerId]);

  function handleSendMessage(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!messageInput.trim()) {
      return;
    }

    setMessages((currentMessages) => [
      ...currentMessages,
      {
        id: crypto.randomUUID(),
        sender: "You",
        body: messageInput.trim(),
        tone: "user",
        time: new Date().toLocaleTimeString([], {
          hour: "2-digit",
          minute: "2-digit",
        }),
      },
    ]);
    setMessageInput("");
  }

  function handleProofSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!proofNote.trim()) {
      return;
    }

    setMessages((currentMessages) => [
      ...currentMessages,
      {
        id: crypto.randomUUID(),
        sender: "You",
        body: `Payment proof submitted: ${proofNote.trim()}`,
        tone: "user",
        time: new Date().toLocaleTimeString([], {
          hour: "2-digit",
          minute: "2-digit",
        }),
      },
      {
        id: crypto.randomUUID(),
        sender: "System",
        body: "Proof uploaded. Waiting for seller review.",
        tone: "system",
        time: new Date().toLocaleTimeString([], {
          hour: "2-digit",
          minute: "2-digit",
        }),
      },
    ]);
    setTradeStarted(true);
    setProofNote("");
  }

  function handleRaiseDispute() {
    if (disputeRaised) {
      return;
    }

    setDisputeRaised(true);
    setMessages((currentMessages) => [
      ...currentMessages,
      {
        id: crypto.randomUUID(),
        sender: "System",
        body: "Dispute raised. Admin team has been notified for manual review.",
        tone: "system",
        time: new Date().toLocaleTimeString([], {
          hour: "2-digit",
          minute: "2-digit",
        }),
      },
    ]);
  }

  if (error) {
    return (
      <main className="min-h-screen bg-[linear-gradient(180deg,_#07131f_0%,_#10273f_100%)] px-6 py-10 text-white md:px-10">
        <div className="mx-auto max-w-4xl rounded-[1.75rem] border border-rose-400/30 bg-rose-400/10 px-6 py-5 text-rose-100">
          {error}
        </div>
      </main>
    );
  }

  if (!offer) {
    return (
      <main className="min-h-screen bg-[linear-gradient(180deg,_#07131f_0%,_#10273f_100%)] px-6 py-10 text-white md:px-10">
        <div className="mx-auto max-w-4xl rounded-[1.75rem] border border-white/10 bg-white/6 px-6 py-5 text-center">
          Loading offer details...
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[linear-gradient(180deg,_#07131f_0%,_#10273f_100%)] px-6 py-10 text-white md:px-10">
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-6">
        <section className="rounded-[2rem] border border-white/10 bg-[radial-gradient(circle_at_top_left,_rgba(247,181,0,0.18),_transparent_30%),linear-gradient(135deg,_rgba(255,255,255,0.08),_rgba(255,255,255,0.03))] p-8">
          <p className="text-xs uppercase tracking-[0.35em] text-sky-200">
            Trade room
          </p>
          <div className="mt-4 flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <h1 className="text-4xl font-semibold md:text-5xl">
                {offer.type} {offer.asset} with {offer.merchant}
              </h1>
              <p className="mt-4 max-w-3xl text-sm leading-7 text-slate-200">
                This detail page is where a real trade flow starts to feel
                trustworthy. It brings together pricing, limits, payment route,
                and trade steps in one clear screen.
              </p>
            </div>
            <span className="rounded-full border border-emerald-300/20 bg-emerald-400/10 px-4 py-2 text-sm font-medium text-emerald-200">
              {offer.status}
            </span>
          </div>
        </section>

        <section className="grid gap-6 lg:grid-cols-[1fr_0.9fr]">
          <SectionCard eyebrow="Offer summary" title="Live listing">
            <div className="grid gap-4 md:grid-cols-2">
              {[
                ["Price", offer.price === "Market linked" ? offer.price : `Rs ${offer.price}`],
                ["Limits", offer.limits],
                ["Payment", offer.payment],
                ["Published", new Date(offer.createdAt).toLocaleString()],
              ].map(([label, value]) => (
                <div
                  key={label}
                  className="rounded-2xl border border-white/10 bg-slate-950/45 p-4"
                >
                  <p className="text-sm text-slate-400">{label}</p>
                  <p className="mt-2 text-lg font-semibold text-white">{value}</p>
                </div>
              ))}
            </div>
            <div className="mt-5 rounded-[1.5rem] border border-white/10 bg-slate-950/45 p-5 text-sm leading-7 text-slate-200">
              {offer.note}
            </div>
            <div className="mt-5 flex flex-wrap gap-3">
              <button
                className="rounded-full bg-amber-400 px-5 py-3 text-sm font-semibold text-slate-950"
                onClick={() => setTradeStarted(true)}
                type="button"
              >
                {tradeStarted ? "Trade in progress" : "Start trade"}
              </button>
              <Link
                href="/offers"
                className="rounded-full border border-white/10 px-5 py-3 text-sm font-semibold text-white"
              >
                Back to offers
              </Link>
            </div>
          </SectionCard>

          <SectionCard eyebrow="Trade steps" title="How this trade works">
            <div className="space-y-3">
              {[
                "Review the listing details and limits.",
                "Open the trade and confirm amount.",
                "Send payment through the listed method.",
                "Wait for seller confirmation and release.",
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
        </section>

        <section className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
          <SectionCard eyebrow="Live chat" title="Trade conversation">
            <div className="space-y-3">
              {messages.map((message) => (
                <div
                  key={message.id}
                  className={`rounded-[1.5rem] px-4 py-4 text-sm leading-7 ${
                    message.tone === "user"
                      ? "ml-auto max-w-[85%] border border-amber-300/20 bg-amber-400/10 text-amber-50"
                      : message.tone === "seller"
                        ? "max-w-[85%] border border-white/10 bg-slate-950/50 text-slate-100"
                        : "max-w-full border border-sky-300/15 bg-sky-300/10 text-sky-100"
                  }`}
                >
                  <div className="flex items-center justify-between gap-4">
                    <span className="font-semibold">{message.sender}</span>
                    <span className="text-xs opacity-75">{message.time}</span>
                  </div>
                  <p className="mt-2">{message.body}</p>
                </div>
              ))}
            </div>
            <form className="mt-5 flex gap-3" onSubmit={handleSendMessage}>
              <input
                className="flex-1 rounded-2xl border border-white/10 bg-slate-950/55 px-4 py-3 text-white outline-none focus:border-amber-300"
                placeholder="Write a message to the counterparty"
                value={messageInput}
                onChange={(event) => setMessageInput(event.target.value)}
              />
              <button
                className="rounded-2xl bg-amber-400 px-5 py-3 text-sm font-semibold text-slate-950"
                type="submit"
              >
                Send
              </button>
            </form>
          </SectionCard>

          <SectionCard eyebrow="Payment proof" title="Escrow and dispute controls">
            <form className="space-y-4" onSubmit={handleProofSubmit}>
              <label className="block">
                <span className="mb-2 block text-sm text-slate-300">
                  Payment note or reference
                </span>
                <textarea
                  className="min-h-28 w-full rounded-2xl border border-white/10 bg-slate-950/55 px-4 py-3 text-white outline-none focus:border-amber-300"
                  placeholder="Bank reference, sender name, or transfer note"
                  value={proofNote}
                  onChange={(event) => setProofNote(event.target.value)}
                />
              </label>
              <button
                className="w-full rounded-2xl bg-emerald-400 px-4 py-3 text-sm font-semibold text-slate-950"
                type="submit"
              >
                Submit proof
              </button>
            </form>

            <div className="mt-5 grid gap-3">
              {[
                ["Trade status", tradeStarted ? "Payment workflow started" : "Waiting to start"],
                ["Escrow", "Funds protected until seller confirmation"],
                ["Support lane", disputeRaised ? "Admin review opened" : "No dispute raised"],
              ].map(([label, value]) => (
                <div
                  key={label}
                  className="rounded-2xl border border-white/10 bg-slate-950/45 px-4 py-4"
                >
                  <p className="text-sm text-slate-400">{label}</p>
                  <p className="mt-2 text-sm font-medium text-white">{value}</p>
                </div>
              ))}
            </div>

            <button
              className="mt-5 w-full rounded-2xl border border-rose-300/20 bg-rose-400/10 px-4 py-3 text-sm font-semibold text-rose-100 transition hover:bg-rose-400/20"
              onClick={handleRaiseDispute}
              type="button"
            >
              {disputeRaised ? "Dispute submitted" : "Raise dispute"}
            </button>
          </SectionCard>
        </section>
      </div>
    </main>
  );
}
