"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { SectionCard } from "@/components/section-card";
import { LogoutButton } from "@/components/logout-button";
import { readSession, type StoredUser } from "@/lib/auth-storage";
import { apiRequest } from "@/lib/api";

const balances = [
  { asset: "PKR Wallet", amount: "Rs 245,000", note: "Available for P2P trades" },
  { asset: "USDT Wallet", amount: "1,840.25", note: "Ready to sell or withdraw" },
  { asset: "Escrow", amount: "320.00 USDT", note: "Locked in active trades" },
];

const trades = [
  { user: "Ali Traders", type: "Buy USDT", amount: "40,000 PKR", status: "Pending" },
  { user: "Karachi Exchange", type: "Sell USDT", amount: "125 USDT", status: "Paid" },
  { user: "Fast P2P Desk", type: "Buy BTC", amount: "0.004 BTC", status: "Completed" },
];

export function DashboardShell() {
  const [user, setUser] = useState<StoredUser | null>(null);
  const [offerCount, setOfferCount] = useState(0);
  const [notificationCount, setNotificationCount] = useState(0);
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    const frameId = window.requestAnimationFrame(() => {
      const session = readSession();
      setUser(session?.user ?? null);
      setIsReady(true);
    });

    return () => window.cancelAnimationFrame(frameId);
  }, []);

  useEffect(() => {
    if (!isReady) {
      return;
    }

    void apiRequest("/api/offers")
      .then((result) => {
        const userOffers = result.offers.filter(
          (offer: { userId: string }) => offer.userId === user?.id
        );
        setOfferCount(userOffers.length);
      })
      .catch(() => {
        setOfferCount(0);
      });

    if (user?.id) {
      void apiRequest(`/api/notifications?userId=${user.id}`)
        .then((result) => {
          setNotificationCount(result.notifications.length);
        })
        .catch(() => {
          setNotificationCount(0);
        });
    }
  }, [isReady, user?.id]);

  if (!isReady) {
    return (
      <main className="min-h-screen bg-[linear-gradient(180deg,_#07131f_0%,_#0d2135_100%)] px-6 py-10 text-white md:px-10">
        <div className="mx-auto flex w-full max-w-6xl items-center justify-center">
          <div className="rounded-[1.75rem] border border-white/10 bg-white/6 px-8 py-6 text-center backdrop-blur">
            <p className="text-sm uppercase tracking-[0.3em] text-sky-200">
              Loading dashboard
            </p>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[linear-gradient(180deg,_#07131f_0%,_#0d2135_100%)] px-6 py-10 text-white md:px-10">
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-6">
        <section className="overflow-hidden rounded-[2rem] border border-white/10 bg-[radial-gradient(circle_at_top_left,_rgba(247,181,0,0.18),_transparent_34%),linear-gradient(135deg,_rgba(255,255,255,0.08),_rgba(255,255,255,0.02))] p-8">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <p className="text-xs uppercase tracking-[0.35em] text-amber-300">
                Personal dashboard
              </p>
              <h1 className="mt-3 text-4xl font-semibold leading-tight md:text-5xl">
                {user ? `Welcome back, ${user.fullName}.` : "Welcome to your trading desk."}
              </h1>
              <p className="mt-4 max-w-2xl text-sm leading-7 text-slate-200">
                A polished dashboard should feel calm, clear, and trustworthy.
                This area will keep growing into the heart of the app.
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Link
                className="inline-flex items-center gap-2 rounded-full border border-white/10 px-5 py-3 text-sm font-medium text-white transition hover:border-amber-300/35 hover:bg-white/5"
                href="/notifications"
              >
                <span className="text-base">🔔</span>
                <span>Notifications</span>
                <span className="rounded-full bg-amber-400 px-2 py-0.5 text-xs font-semibold text-slate-950">
                  {notificationCount}
                </span>
              </Link>
              <Link
                className="rounded-full bg-amber-400 px-5 py-3 text-sm font-semibold text-slate-950 transition hover:bg-amber-300"
                href="/offers"
              >
                Create or view offers
              </Link>
              <LogoutButton />
            </div>
          </div>
        </section>

        <section className="grid gap-4 md:grid-cols-3">
          {balances.map((card) => (
            <div
              key={card.asset}
              className="rounded-[1.75rem] border border-white/10 bg-white/6 p-6 backdrop-blur"
            >
              <p className="text-sm text-slate-300">{card.asset}</p>
              <h2 className="mt-3 text-3xl font-semibold text-white">
                {card.amount}
              </h2>
              <p className="mt-2 text-sm text-emerald-300">{card.note}</p>
            </div>
          ))}
        </section>

        <section className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
          <SectionCard eyebrow="Overview" title="Account status">
            <div className="grid gap-4 md:grid-cols-2">
              {[
                ["KYC status", "In review"],
                ["Payment methods", "2 linked bank accounts"],
                ["Your offers", `${offerCount} created`],
                ["Signed in as", user?.email || "Guest mode"],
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
          </SectionCard>

          <SectionCard eyebrow="Quick actions" title="High-value actions">
            <div className="space-y-3">
              {[
                { label: "Create a buy offer", href: "/offers" },
                { label: "Create a sell offer", href: "/offers" },
                { label: "Open wallet center", href: "/wallet" },
                { label: "Request a withdrawal", href: "/wallet/withdraw" },
              ].map((item) => (
                <Link
                  key={item.label}
                  href={item.href}
                  className="block w-full rounded-2xl border border-white/10 bg-slate-950/55 px-4 py-4 text-left text-sm font-medium text-slate-100 transition hover:bg-slate-900"
                >
                  {item.label}
                </Link>
              ))}
            </div>
          </SectionCard>
        </section>

        <section className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
          <SectionCard eyebrow="Trade activity" title="Recent trades">
            <div className="overflow-hidden rounded-2xl border border-white/10">
              <table className="w-full border-collapse bg-slate-950/45 text-left text-sm">
                <thead className="bg-white/5 text-slate-300">
                  <tr>
                    <th className="px-4 py-3 font-medium">Counterparty</th>
                    <th className="px-4 py-3 font-medium">Trade</th>
                    <th className="px-4 py-3 font-medium">Amount</th>
                    <th className="px-4 py-3 font-medium">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {trades.map((trade) => (
                    <tr
                      key={`${trade.user}-${trade.amount}`}
                      className="border-t border-white/10"
                    >
                      <td className="px-4 py-4 text-white">{trade.user}</td>
                      <td className="px-4 py-4 text-slate-200">{trade.type}</td>
                      <td className="px-4 py-4 text-slate-200">{trade.amount}</td>
                      <td className="px-4 py-4 text-amber-300">{trade.status}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </SectionCard>

          <SectionCard eyebrow="Profile summary" title="User details">
            <div className="space-y-3 text-sm leading-7 text-slate-200">
              <p>
                <span className="text-slate-400">Full name:</span>{" "}
                {user?.fullName || "Not signed in"}
              </p>
              <p>
                <span className="text-slate-400">Mobile:</span>{" "}
                {user?.mobile || "Add mobile number"}
              </p>
              <p>
                <span className="text-slate-400">Email:</span>{" "}
                {user?.email || "No email loaded"}
              </p>
              <p>
                <span className="text-slate-400">Member since:</span>{" "}
                {user?.createdAt
                  ? new Date(user.createdAt).toLocaleDateString()
                  : "New visitor"}
              </p>
            </div>
          </SectionCard>
        </section>
      </div>
    </main>
  );
}
