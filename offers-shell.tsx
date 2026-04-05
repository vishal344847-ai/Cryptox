"use client";

import { FormEvent, useEffect, useState } from "react";
import Link from "next/link";
import { SectionCard } from "@/components/section-card";
import { readSession } from "@/lib/auth-storage";
import { apiRequest } from "@/lib/api";

type ApiOffer = {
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

export function OffersShell() {
  const [offers, setOffers] = useState<ApiOffer[]>([]);
  const [type, setType] = useState("Buy");
  const [asset, setAsset] = useState("USDT");
  const [price, setPrice] = useState("");
  const [limits, setLimits] = useState("");
  const [payment, setPayment] = useState("");
  const [note, setNote] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedAsset, setSelectedAsset] = useState("All");
  const [selectedStatus, setSelectedStatus] = useState("All");

  useEffect(() => {
    void apiRequest("/api/offers")
      .then((result) => setOffers(result.offers))
      .catch(() => setError("Offers could not be loaded right now."));
  }, []);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const session = readSession();
    setMessage("");
    setError("");

    if (!session) {
      setError("Please login first so your offer can be attached to your account.");
      return;
    }

    try {
      const result = await apiRequest("/api/offers", {
        method: "POST",
        body: {
          merchant: session.user.fullName,
          userId: session.user.id,
          type,
          asset,
          price,
          limits,
          payment,
          note,
        },
      });

      setOffers((currentOffers) => [result.offer, ...currentOffers]);
      setPrice("");
      setLimits("");
      setPayment("");
      setNote("");
      setMessage("Your offer has been created and added to the marketplace.");
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : "Offer could not be created."
      );
    }
  }

  const filteredOffers = offers.filter((offer) => {
    const matchesSearch =
      offer.merchant.toLowerCase().includes(searchTerm.toLowerCase()) ||
      offer.payment.toLowerCase().includes(searchTerm.toLowerCase()) ||
      offer.note.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesAsset =
      selectedAsset === "All" ? true : offer.asset === selectedAsset;
    const matchesStatus =
      selectedStatus === "All" ? true : offer.status === selectedStatus.toLowerCase();

    return matchesSearch && matchesAsset && matchesStatus;
  });

  return (
    <main className="min-h-screen bg-[linear-gradient(180deg,_#07131f_0%,_#10273f_100%)] px-6 py-10 text-white md:px-10">
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-6">
        <section className="grid gap-6 lg:grid-cols-[0.95fr_1.05fr]">
          <SectionCard eyebrow="Create offer" title="Launch a polished P2P listing">
            <form className="space-y-4" onSubmit={handleSubmit}>
              <div className="grid gap-4 md:grid-cols-2">
                <label className="block">
                  <span className="mb-2 block text-sm text-slate-300">Type</span>
                  <select
                    className="w-full rounded-2xl border border-white/10 bg-slate-950/60 px-4 py-3 text-white outline-none focus:border-amber-300"
                    value={type}
                    onChange={(event) => setType(event.target.value)}
                  >
                    <option>Buy</option>
                    <option>Sell</option>
                  </select>
                </label>
                <label className="block">
                  <span className="mb-2 block text-sm text-slate-300">Asset</span>
                  <select
                    className="w-full rounded-2xl border border-white/10 bg-slate-950/60 px-4 py-3 text-white outline-none focus:border-amber-300"
                    value={asset}
                    onChange={(event) => setAsset(event.target.value)}
                  >
                    <option>USDT</option>
                    <option>BTC</option>
                    <option>ETH</option>
                  </select>
                </label>
              </div>
              <label className="block">
                <span className="mb-2 block text-sm text-slate-300">Price</span>
                <input
                  className="w-full rounded-2xl border border-white/10 bg-slate-950/60 px-4 py-3 text-white outline-none focus:border-amber-300"
                  placeholder="279.40"
                  value={price}
                  onChange={(event) => setPrice(event.target.value)}
                />
              </label>
              <label className="block">
                <span className="mb-2 block text-sm text-slate-300">Limits</span>
                <input
                  className="w-full rounded-2xl border border-white/10 bg-slate-950/60 px-4 py-3 text-white outline-none focus:border-amber-300"
                  placeholder="20,000 - 250,000 PKR"
                  value={limits}
                  onChange={(event) => setLimits(event.target.value)}
                />
              </label>
              <label className="block">
                <span className="mb-2 block text-sm text-slate-300">Payment method</span>
                <input
                  className="w-full rounded-2xl border border-white/10 bg-slate-950/60 px-4 py-3 text-white outline-none focus:border-amber-300"
                  placeholder="Bank transfer / JazzCash / EasyPaisa"
                  value={payment}
                  onChange={(event) => setPayment(event.target.value)}
                />
              </label>
              <label className="block">
                <span className="mb-2 block text-sm text-slate-300">Seller note</span>
                <textarea
                  className="min-h-28 w-full rounded-2xl border border-white/10 bg-slate-950/60 px-4 py-3 text-white outline-none focus:border-amber-300"
                  placeholder="Add short trust-building details for your listing"
                  value={note}
                  onChange={(event) => setNote(event.target.value)}
                />
              </label>
              <button
                className="w-full rounded-2xl bg-amber-400 px-4 py-3 font-semibold text-slate-950 transition hover:bg-amber-300"
                type="submit"
              >
                Publish offer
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

          <SectionCard eyebrow="Safety layer" title="Protected trading flow">
            <div className="space-y-3">
              {[
                "Offer matched",
                "Escrow locks crypto",
                "Buyer sends payment",
                "Seller confirms and releases funds",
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
            <div className="mt-6 rounded-[1.5rem] border border-white/10 bg-slate-950/45 p-5">
              <p className="text-sm uppercase tracking-[0.3em] text-sky-200">
                Product detail
              </p>
              <p className="mt-3 text-sm leading-7 text-slate-300">
                Good design is not just color. It is confidence, spacing,
                clarity, and friction-free actions. We will keep building this
                standard into every screen.
              </p>
            </div>
          </SectionCard>
        </section>

        <SectionCard eyebrow="Marketplace" title="Available P2P offers">
          <div className="mb-6 grid gap-4 md:grid-cols-[1.2fr_0.8fr_0.8fr]">
            <label className="block">
              <span className="mb-2 block text-sm text-slate-300">Search</span>
              <input
                className="w-full rounded-2xl border border-white/10 bg-slate-950/60 px-4 py-3 text-white outline-none focus:border-amber-300"
                placeholder="Merchant, payment method, or note"
                value={searchTerm}
                onChange={(event) => setSearchTerm(event.target.value)}
              />
            </label>
            <label className="block">
              <span className="mb-2 block text-sm text-slate-300">Asset filter</span>
              <select
                className="w-full rounded-2xl border border-white/10 bg-slate-950/60 px-4 py-3 text-white outline-none focus:border-amber-300"
                value={selectedAsset}
                onChange={(event) => setSelectedAsset(event.target.value)}
              >
                <option>All</option>
                <option>USDT</option>
                <option>BTC</option>
                <option>ETH</option>
              </select>
            </label>
            <label className="block">
              <span className="mb-2 block text-sm text-slate-300">Status filter</span>
              <select
                className="w-full rounded-2xl border border-white/10 bg-slate-950/60 px-4 py-3 text-white outline-none focus:border-amber-300"
                value={selectedStatus}
                onChange={(event) => setSelectedStatus(event.target.value)}
              >
                <option>All</option>
                <option>Active</option>
                <option>Review</option>
                <option>Hidden</option>
              </select>
            </label>
          </div>

          <div className="mb-5 rounded-[1.5rem] border border-white/10 bg-slate-950/45 px-4 py-4 text-sm text-slate-300">
            Showing {filteredOffers.length} offer(s) from {offers.length} total listings.
          </div>

          <div className="grid gap-4 lg:grid-cols-3">
            {filteredOffers.map((offer) => (
              <article
                key={offer.id}
                className="rounded-[1.5rem] border border-white/10 bg-slate-950/50 p-5 transition hover:-translate-y-0.5 hover:border-amber-300/30"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-sm uppercase tracking-[0.25em] text-sky-200">
                      {offer.type} {offer.asset}
                    </p>
                    <h2 className="mt-3 text-xl font-semibold text-white">
                      {offer.merchant}
                    </h2>
                  </div>
                  <span className="rounded-full border border-emerald-300/20 bg-emerald-400/10 px-3 py-1 text-xs font-medium capitalize text-emerald-200">
                    {offer.status}
                  </span>
                </div>
                <p className="mt-4 text-3xl font-semibold text-amber-300">
                  {offer.price === "Market linked" ? offer.price : `Rs ${offer.price}`}
                </p>
                <div className="mt-5 space-y-2 text-sm text-slate-300">
                  <p>Limits: {offer.limits}</p>
                  <p>Payment method: {offer.payment}</p>
                  <p>{offer.note}</p>
                </div>
                <Link
                  className="mt-6 block w-full rounded-2xl bg-emerald-400 px-4 py-3 text-center font-semibold text-slate-950 transition hover:bg-emerald-300"
                  href={`/offers/${offer.id}`}
                >
                  Open trade
                </Link>
              </article>
            ))}
            {filteredOffers.length === 0 ? (
              <div className="rounded-[1.5rem] border border-white/10 bg-slate-950/50 p-5 text-sm text-slate-300">
                No offers match your current filters.
              </div>
            ) : null}
          </div>
        </SectionCard>
      </div>
    </main>
  );
}
