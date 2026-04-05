"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { SectionCard } from "@/components/section-card";
import { getMarketTerminal, marketSummaries } from "@/lib/market-data";
import { apiRequest } from "@/lib/api";

export function MarketsShell() {
  const [search, setSearch] = useState("");
  const [selectedPair, setSelectedPair] = useState("BTC-USDT");
  const [timeframe, setTimeframe] = useState("1D");
  const [candles, setCandles] = useState<
    Array<{ open: number; high: number; low: number; close: number; time: string }>
  >([]);

  const filteredRows = useMemo(() => {
    return marketSummaries.filter((row) =>
      row.symbol.toLowerCase().includes(search.toLowerCase())
    );
  }, [search]);

  const selectedMarket = getMarketTerminal(selectedPair);

  useEffect(() => {
    let active = true;

    async function loadCandles() {
      try {
        const result = await apiRequest(
          `/api/market-candles?symbol=${encodeURIComponent(selectedPair)}&timeframe=${encodeURIComponent(timeframe)}`
        );

        if (!active) {
          return;
        }

        setCandles(result.candles || []);
      } catch {
        if (!active) {
          return;
        }

        setCandles([]);
      }
    }

    void loadCandles();
    const intervalId = window.setInterval(() => {
      void loadCandles();
    }, 5000);

    return () => {
      active = false;
      window.clearInterval(intervalId);
    };
  }, [selectedPair, timeframe]);

  const range = useMemo(() => {
    if (candles.length === 0) {
      return null;
    }

    return {
      max: Math.max(...candles.map((item) => item.high)),
      min: Math.min(...candles.map((item) => item.low)),
    };
  }, [candles]);

  return (
    <main className="min-h-screen bg-[linear-gradient(180deg,_#07131f_0%,_#0d2135_50%,_#102941_100%)] px-6 py-10 text-white md:px-10">
      <div className="mx-auto flex w-full max-w-7xl flex-col gap-6">
        <section className="rounded-[2rem] border border-white/10 bg-[radial-gradient(circle_at_top_left,_rgba(93,225,255,0.16),_transparent_26%),radial-gradient(circle_at_top_right,_rgba(247,181,0,0.16),_transparent_26%),linear-gradient(135deg,_rgba(255,255,255,0.08),_rgba(255,255,255,0.03))] p-8">
          <p className="text-xs uppercase tracking-[0.35em] text-sky-200">
            Markets
          </p>
          <div className="mt-4 flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <h1 className="text-4xl font-semibold md:text-5xl">
                The exchange side of CryptoX starts here.
              </h1>
              <p className="mt-4 max-w-3xl text-sm leading-7 text-slate-200">
                Binance-like product banane ke liye humein markets, watchlists,
                order books, trade screens, wallet rails, aur admin risk flows
                sab build karne honge. Yeh page us direction ka first serious
                step hai.
              </p>
            </div>
            <div className="rounded-[1.5rem] border border-white/10 bg-slate-950/45 px-5 py-4">
              <p className="text-xs uppercase tracking-[0.3em] text-amber-300">
                Current focus
              </p>
              <p className="mt-2 text-lg font-semibold text-white">
                Market discovery + trading context
              </p>
            </div>
          </div>
        </section>

        <section className="grid gap-6 xl:grid-cols-[0.95fr_1.1fr_0.85fr]">
          <SectionCard eyebrow="Market list" title="Top pairs">
            <div className="mb-4">
              <input
                className="w-full rounded-2xl border border-white/10 bg-slate-950/55 px-4 py-3 text-white outline-none focus:border-amber-300"
                placeholder="Search pair"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
              />
            </div>
            <div className="space-y-2">
              {filteredRows.map((row) => (
                <button
                  key={row.symbol}
                  className={`flex w-full items-center justify-between rounded-2xl border px-4 py-4 text-left transition ${
                    selectedPair === row.symbol
                      ? "border-amber-300/35 bg-amber-400/8"
                      : "border-white/10 bg-slate-950/45 hover:bg-slate-900"
                  }`}
                  onClick={() => setSelectedPair(row.symbol)}
                  type="button"
                >
                  <div>
                    <p className="text-sm font-semibold text-white">{row.symbol}</p>
                    <p className="mt-1 text-xs text-slate-400">Volume {row.volume}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-semibold text-white">{row.price}</p>
                    <p
                      className={`mt-1 text-xs font-medium ${
                        row.trend === "up" ? "text-emerald-300" : "text-rose-300"
                      }`}
                    >
                      {row.change}
                    </p>
                  </div>
                </button>
              ))}
            </div>
          </SectionCard>

          <SectionCard eyebrow="Trading panel" title={selectedMarket.symbol}>
            <div className="grid gap-4 md:grid-cols-3">
              {[
                ["Last price", selectedMarket.markPrice],
                ["24h high", selectedMarket.high],
                ["24h low", selectedMarket.low],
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

            <div className="mt-4 flex flex-wrap items-center gap-3">
              <div className="rounded-full border border-emerald-400/25 bg-emerald-400/10 px-4 py-2 text-xs uppercase tracking-[0.25em] text-emerald-200">
                {selectedMarket.sentiment}
              </div>
              <Link
                href={`/markets/${selectedMarket.symbol}`}
                className="rounded-full bg-amber-400 px-4 py-2 text-sm font-semibold text-slate-950 transition hover:bg-amber-300"
              >
                Open trading terminal
              </Link>
            </div>

            <div className="mt-5 rounded-[1.75rem] border border-white/10 bg-slate-950/45 p-5">
              <div className="mb-4 flex items-center justify-between">
                <p className="text-sm font-medium text-white">Price chart area</p>
                <div className="flex gap-2 text-xs text-slate-300">
                  {["15m", "1H", "4H", "1D"].map((tab) => (
                    <button
                      key={tab}
                      type="button"
                      onClick={() => setTimeframe(tab)}
                      className={`rounded-full px-3 py-1 ${
                        tab === timeframe
                          ? "bg-amber-400 text-slate-950"
                          : "border border-white/10 bg-white/5"
                      }`}
                    >
                      {tab}
                    </button>
                  ))}
                </div>
              </div>
              <div className="h-72 rounded-[1.5rem] bg-[linear-gradient(180deg,_rgba(14,36,55,0.4),_rgba(7,19,31,0.95)),radial-gradient(circle_at_top,_rgba(93,225,255,0.14),_transparent_40%)] p-4">
                {range ? (
                  <svg viewBox="0 0 840 320" className="h-full w-full">
                    {candles.map((candle, index) => {
                      const x = index * 19 + 10;
                      const span = range.max - range.min || 1;
                      const yHigh = 18 + ((range.max - candle.high) / span) * 260;
                      const yLow = 18 + ((range.max - candle.low) / span) * 260;
                      const yOpen = 18 + ((range.max - candle.open) / span) * 260;
                      const yClose = 18 + ((range.max - candle.close) / span) * 260;
                      const isUp = candle.close >= candle.open;
                      const bodyTop = Math.min(yOpen, yClose);
                      const bodyHeight = Math.max(Math.abs(yClose - yOpen), 4);

                      return (
                        <g key={`${candle.time}-${index}`}>
                          <line
                            x1={x + 6}
                            x2={x + 6}
                            y1={yHigh}
                            y2={yLow}
                            stroke={isUp ? "#31d0aa" : "#ff7b72"}
                            strokeWidth="2"
                          />
                          <rect
                            x={x}
                            y={bodyTop}
                            width="12"
                            height={bodyHeight}
                            rx="4"
                            fill={isUp ? "#31d0aa" : "#ff7b72"}
                          />
                        </g>
                      );
                    })}
                  </svg>
                ) : (
                  <div className="flex h-full items-center justify-center text-sm text-slate-400">
                    Loading live candles...
                  </div>
                )}
              </div>
            </div>
          </SectionCard>

          <SectionCard eyebrow="Order book" title="Depth snapshot">
            <div className="space-y-3">
              <div>
                <p className="mb-2 text-xs uppercase tracking-[0.25em] text-rose-300">
                  Asks
                </p>
                <div className="space-y-2">
                  {selectedMarket.orderBook.asks.map(([price, amount, total]) => (
                    <div
                      key={`${price}-${amount}`}
                      className="grid grid-cols-3 rounded-xl border border-white/8 bg-slate-950/45 px-3 py-3 text-xs"
                    >
                      <span className="text-rose-300">{price}</span>
                      <span className="text-slate-200">{amount}</span>
                      <span className="text-slate-400">{total}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="rounded-2xl border border-white/10 bg-emerald-400/10 px-4 py-4 text-center">
                <p className="text-xs uppercase tracking-[0.25em] text-emerald-200">
                  Mid price
                </p>
                <p className="mt-2 text-2xl font-semibold text-white">
                  {selectedMarket.markPrice}
                </p>
              </div>

              <div>
                <p className="mb-2 text-xs uppercase tracking-[0.25em] text-emerald-300">
                  Bids
                </p>
                <div className="space-y-2">
                  {selectedMarket.orderBook.bids.map(([price, amount, total]) => (
                    <div
                      key={`${price}-${amount}`}
                      className="grid grid-cols-3 rounded-xl border border-white/8 bg-slate-950/45 px-3 py-3 text-xs"
                    >
                      <span className="text-emerald-300">{price}</span>
                      <span className="text-slate-200">{amount}</span>
                      <span className="text-slate-400">{total}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </SectionCard>
        </section>
      </div>
    </main>
  );
}
