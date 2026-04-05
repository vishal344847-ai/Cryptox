"use client";

import Link from "next/link";
import { SectionCard } from "@/components/section-card";

const wallets = [
  {
    asset: "PKR Wallet",
    balance: "Rs 245,000",
    available: "Rs 210,000 available",
    accent: "text-emerald-300",
  },
  {
    asset: "USDT Wallet",
    balance: "1,840.25",
    available: "1,520.25 available",
    accent: "text-sky-300",
  },
  {
    asset: "Escrow",
    balance: "320.00 USDT",
    available: "Locked in active trades",
    accent: "text-amber-300",
  },
];

const transactions = [
  { label: "Bank deposit request", amount: "+ Rs 50,000", status: "Pending review" },
  { label: "USDT release", amount: "+ 125 USDT", status: "Completed" },
  { label: "Withdrawal request", amount: "- Rs 15,000", status: "Processing" },
];

export function WalletShell() {
  return (
    <main className="min-h-screen bg-[linear-gradient(180deg,_#07131f_0%,_#0f2438_100%)] px-6 py-10 text-white md:px-10">
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-6">
        <section className="rounded-[2rem] border border-white/10 bg-[radial-gradient(circle_at_top_left,_rgba(93,225,255,0.16),_transparent_30%),radial-gradient(circle_at_top_right,_rgba(247,181,0,0.18),_transparent_30%),linear-gradient(135deg,_rgba(255,255,255,0.08),_rgba(255,255,255,0.03))] p-8">
          <p className="text-xs uppercase tracking-[0.35em] text-sky-200">
            Wallet center
          </p>
          <div className="mt-4 flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <h1 className="text-4xl font-semibold md:text-5xl">
                Move funds with clarity and confidence.
              </h1>
              <p className="mt-4 max-w-3xl text-sm leading-7 text-slate-200">
                A serious crypto product needs clean balance visibility,
                predictable deposit flows, and friction-free withdrawal actions.
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Link
                href="/wallet/deposit"
                className="rounded-full bg-amber-400 px-5 py-3 text-sm font-semibold text-slate-950"
              >
                Deposit
              </Link>
              <Link
                href="/wallet/withdraw"
                className="rounded-full border border-white/10 px-5 py-3 text-sm font-semibold text-white"
              >
                Withdraw
              </Link>
            </div>
          </div>
        </section>

        <section className="grid gap-4 md:grid-cols-3">
          {wallets.map((wallet) => (
            <div
              key={wallet.asset}
              className="rounded-[1.75rem] border border-white/10 bg-white/6 p-6 backdrop-blur"
            >
              <p className="text-sm text-slate-300">{wallet.asset}</p>
              <h2 className="mt-3 text-3xl font-semibold text-white">
                {wallet.balance}
              </h2>
              <p className={`mt-2 text-sm ${wallet.accent}`}>{wallet.available}</p>
            </div>
          ))}
        </section>

        <section className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
          <SectionCard eyebrow="Movement history" title="Recent wallet activity">
            <div className="space-y-3">
              {transactions.map((item) => (
                <div
                  key={`${item.label}-${item.amount}`}
                  className="flex items-center justify-between rounded-2xl border border-white/10 bg-slate-950/45 px-4 py-4"
                >
                  <div>
                    <p className="text-sm font-medium text-white">{item.label}</p>
                    <p className="mt-1 text-sm text-slate-400">{item.status}</p>
                  </div>
                  <p className="text-sm font-semibold text-emerald-300">{item.amount}</p>
                </div>
              ))}
            </div>
          </SectionCard>

          <SectionCard eyebrow="Operations" title="Popular wallet actions">
            <div className="space-y-3">
              {[
                { label: "Create deposit request", href: "/wallet/deposit" },
                { label: "Create withdrawal request", href: "/wallet/withdraw" },
                { label: "Review trade wallet activity", href: "/dashboard" },
                { label: "Browse offers with balance in mind", href: "/offers" },
              ].map((item) => (
                <Link
                  key={item.label}
                  href={item.href}
                  className="block rounded-2xl border border-white/10 bg-slate-950/55 px-4 py-4 text-sm font-medium text-slate-100 transition hover:bg-slate-900"
                >
                  {item.label}
                </Link>
              ))}
            </div>
          </SectionCard>
        </section>
      </div>
    </main>
  );
}
