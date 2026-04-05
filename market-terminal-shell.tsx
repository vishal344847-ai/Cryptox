"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { SectionCard } from "@/components/section-card";
import { getMarketTerminal, marketSummaries } from "@/lib/market-data";
import { apiRequest } from "@/lib/api";

type MarketTerminalShellProps = {
  symbol: string;
};

export function MarketTerminalShell({ symbol }: MarketTerminalShellProps) {
  const market = getMarketTerminal(symbol);
  const [timeframe, setTimeframe] = useState("4H");
  const [candleState, setCandleState] = useState<{
    candles: Array<{ open: number; high: number; low: number; close: number; time: string }>;
    lastPrice: string;
    change: string;
  } | null>(null);
  const watchlist = marketSummaries
    .filter((item) => item.symbol !== market.symbol)
    .slice(0, 4);

  useEffect(() => {
    let active = true;

    async function loadCandles() {
      try {
        const result = await apiRequest(
          `/api/market-candles?symbol=${encodeURIComponent(symbol)}&timeframe=${encodeURIComponent(timeframe)}`
        );

        if (!active) {
          return;
        }

        setCandleState({
          candles: result.candles,
          lastPrice: result.lastPrice,
          change: result.change,
        });
      } catch {
        if (!active) {
          return;
        }

        setCandleState(null);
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
  }, [symbol, timeframe]);

  const candleMeta = useMemo(() => {
    const candles = candleState?.candles || [];
    if (candles.length === 0) {
      return null;
    }

    const highs = candles.map((item) => item.high);
    const lows = candles.map((item) => item.low);

    return {
      max: Math.max(...highs),
      min: Math.min(...lows),
    };
  }, [candleState]);

  return (
    <main className="min-h-screen bg-[linear-gradient(180deg,_#050f18_0%,_#091c2b_50%,_#0b2234_100%)] px-6 py-10 text-white md:px-10">
      <div className="mx-auto flex w-full max-w-7xl flex-col gap-6">
        <section className="rounded-[2rem] border border-white/10 bg-[radial-gradient(circle_at_top_left,_rgba(57,210,255,0.16),_transparent_28%),radial-gradient(circle_at_top_right,_rgba(247,181,0,0.16),_transparent_28%),linear-gradient(135deg,_rgba(255,255,255,0.08),_rgba(255,255,255,0.03))] p-8">
          <div className="flex flex-col gap-5 xl:flex-row xl:items-end xl:justify-between">
            <div>
              <p className="text-xs uppercase tracking-[0.35em] text-sky-200">
                Trading terminal
              </p>
              <h1 className="mt-3 text-4xl font-semibold md:text-5xl">
                {market.baseAsset}/{market.quoteAsset} professional workspace
              </h1>
              <p className="mt-4 max-w-3xl text-sm leading-7 text-slate-200">
                Binance-like product ke liye har pair ka apna focused terminal
                hota hai jahan price context, order depth, quick order entry,
                recent trades, aur watchlist sab aik jagah milte hain. Yeh usi
                direction ka next step hai.
              </p>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              {[
                ["Mark price", market.markPrice],
                ["24h change", candleState?.change || market.change],
                ["24h volume", market.volume],
                ["Funding", market.fundingRate],
              ].map(([label, value]) => (
                <div
                  key={label}
                  className="rounded-[1.5rem] border border-white/10 bg-slate-950/45 px-5 py-4"
                >
                  <p className="text-xs uppercase tracking-[0.25em] text-slate-400">
                    {label}
                  </p>
                  <p className="mt-2 text-xl font-semibold text-white">
                    {value}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="grid gap-6 xl:grid-cols-[1.15fr_0.85fr]">
          <div className="space-y-6">
            <SectionCard eyebrow="Chart zone" title={`${market.symbol} price structure`}>
              <div className="grid gap-4 md:grid-cols-4">
                {[
                  ["Index price", market.indexPrice],
                  ["24h high", market.high],
                  ["24h low", market.low],
                  ["Turnover", market.turnover],
                ].map(([label, value]) => (
                  <div
                    key={label}
                    className="rounded-2xl border border-white/10 bg-slate-950/50 p-4"
                  >
                    <p className="text-sm text-slate-400">{label}</p>
                    <p className="mt-2 text-lg font-semibold text-white">
                      {value}
                    </p>
                  </div>
                ))}
              </div>

              <div className="mt-5 rounded-[1.75rem] border border-white/10 bg-slate-950/45 p-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="text-sm font-medium text-white">
                      Execution overview
                    </p>
                    <p className="mt-1 text-xs uppercase tracking-[0.25em] text-amber-300">
                      {market.watchlistTag}
                    </p>
                  </div>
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

                <div className="mt-5 h-80 rounded-[1.5rem] bg-[linear-gradient(180deg,_rgba(9,28,43,0.45),_rgba(5,15,24,0.95)),radial-gradient(circle_at_top,_rgba(57,210,255,0.18),_transparent_42%)] p-4">
                  {candleState?.candles && candleMeta ? (
                    <svg viewBox="0 0 840 320" className="h-full w-full">
                      {candleState.candles.map((candle, index) => {
                        const x = index * 19 + 10;
                        const range = candleMeta.max - candleMeta.min || 1;
                        const yHigh = 18 + ((candleMeta.max - candle.high) / range) * 260;
                        const yLow = 18 + ((candleMeta.max - candle.low) / range) * 260;
                        const yOpen = 18 + ((candleMeta.max - candle.open) / range) * 260;
                        const yClose = 18 + ((candleMeta.max - candle.close) / range) * 260;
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
                <div className="mt-4 flex items-center justify-between text-sm">
                  <span className="text-slate-300">Live mark price</span>
                  <span className="font-semibold text-white">
                    {candleState?.lastPrice || market.markPrice}
                  </span>
                </div>
              </div>
            </SectionCard>

            <section className="grid gap-6 lg:grid-cols-2">
              <SectionCard eyebrow="Recent prints" title="Latest trades">
                <div className="space-y-2">
                  {market.recentTrades.map((trade) => (
                    <div
                      key={`${trade.time}-${trade.price}`}
                      className="grid grid-cols-3 items-center rounded-2xl border border-white/10 bg-slate-950/50 px-4 py-3 text-sm"
                    >
                      <span
                        className={
                          trade.side === "buy"
                            ? "text-emerald-300"
                            : "text-rose-300"
                        }
                      >
                        {trade.price}
                      </span>
                      <span className="text-slate-200">{trade.amount}</span>
                      <span className="text-right text-slate-400">
                        {trade.time}
                      </span>
                    </div>
                  ))}
                </div>
              </SectionCard>

              <SectionCard eyebrow="Watchlist" title="Pairs to monitor">
                <div className="space-y-3">
                  {watchlist.map((item) => (
                    <Link
                      key={item.symbol}
                      href={`/markets/${item.symbol}`}
                      className="flex items-center justify-between rounded-2xl border border-white/10 bg-slate-950/50 px-4 py-4 transition hover:border-amber-300/30 hover:bg-slate-900"
                    >
                      <div>
                        <p className="font-semibold text-white">{item.symbol}</p>
                        <p className="mt-1 text-xs text-slate-400">
                          Vol {item.volume}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="font-semibold text-white">{item.price}</p>
                        <p
                          className={
                            item.trend === "up"
                              ? "mt-1 text-xs text-emerald-300"
                              : "mt-1 text-xs text-rose-300"
                          }
                        >
                          {item.change}
                        </p>
                      </div>
                    </Link>
                  ))}
                </div>
              </SectionCard>
            </section>
          </div>

          <div className="space-y-6">
            <SectionCard eyebrow="Execution" title="Buy / sell panel">
              <div className="grid gap-3 sm:grid-cols-2">
                {[
                  ["Order type", "Limit"],
                  ["Leverage view", "Spot mode"],
                  ["Available balance", "12,840.00 USDT"],
                  ["Fee tier", "VIP 0"],
                ].map(([label, value]) => (
                  <div
                    key={label}
                    className="rounded-2xl border border-white/10 bg-slate-950/50 p-4"
                  >
                    <p className="text-sm text-slate-400">{label}</p>
                    <p className="mt-2 text-lg font-semibold text-white">
                      {value}
                    </p>
                  </div>
                ))}
              </div>

              <div className="mt-5 grid gap-4 lg:grid-cols-2">
                <div className="rounded-[1.75rem] border border-emerald-400/20 bg-emerald-400/10 p-5">
                  <p className="text-xs uppercase tracking-[0.25em] text-emerald-200">
                    Buy {market.baseAsset}
                  </p>
                  <div className="mt-4 space-y-3">
                    {[
                      ["Limit price", market.markPrice],
                      ["Amount", `0.250 ${market.baseAsset}`],
                      ["Total", "17,105.02 USDT"],
                    ].map(([label, value]) => (
                      <div
                        key={label}
                        className="rounded-2xl border border-white/10 bg-slate-950/45 px-4 py-3"
                      >
                        <p className="text-xs uppercase tracking-[0.2em] text-slate-400">
                          {label}
                        </p>
                        <p className="mt-2 text-white">{value}</p>
                      </div>
                    ))}
                  </div>
                  <button
                    type="button"
                    className="mt-4 w-full rounded-2xl bg-emerald-400 px-4 py-3 font-semibold text-slate-950 transition hover:bg-emerald-300"
                  >
                    Place buy order
                  </button>
                </div>

                <div className="rounded-[1.75rem] border border-rose-400/20 bg-rose-400/10 p-5">
                  <p className="text-xs uppercase tracking-[0.25em] text-rose-200">
                    Sell {market.baseAsset}
                  </p>
                  <div className="mt-4 space-y-3">
                    {[
                      ["Limit price", market.markPrice],
                      ["Amount", `0.180 ${market.baseAsset}`],
                      ["Receive", "12,315.61 USDT"],
                    ].map(([label, value]) => (
                      <div
                        key={label}
                        className="rounded-2xl border border-white/10 bg-slate-950/45 px-4 py-3"
                      >
                        <p className="text-xs uppercase tracking-[0.2em] text-slate-400">
                          {label}
                        </p>
                        <p className="mt-2 text-white">{value}</p>
                      </div>
                    ))}
                  </div>
                  <button
                    type="button"
                    className="mt-4 w-full rounded-2xl bg-rose-400 px-4 py-3 font-semibold text-slate-950 transition hover:bg-rose-300"
                  >
                    Place sell order
                  </button>
                </div>
              </div>
            </SectionCard>

            <SectionCard eyebrow="Depth" title="Order book">
              <div className="space-y-3">
                <div>
                  <p className="mb-2 text-xs uppercase tracking-[0.25em] text-rose-300">
                    Asks
                  </p>
                  <div className="space-y-2">
                    {market.orderBook.asks.map(([price, amount, total]) => (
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

                <div className="rounded-2xl border border-white/10 bg-amber-400/10 px-4 py-4 text-center">
                  <p className="text-xs uppercase tracking-[0.25em] text-amber-200">
                    Mid market
                  </p>
                  <p className="mt-2 text-2xl font-semibold text-white">
                    {market.markPrice}
                  </p>
                </div>

                <div>
                  <p className="mb-2 text-xs uppercase tracking-[0.25em] text-emerald-300">
                    Bids
                  </p>
                  <div className="space-y-2">
                    {market.orderBook.bids.map(([price, amount, total]) => (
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
          </div>
        </section>

        <div className="flex justify-between gap-4">
          <Link
            href="/markets"
            className="rounded-full border border-white/10 px-4 py-3 text-sm text-slate-200 transition hover:border-amber-300/35 hover:bg-white/5"
          >
            Back to markets
          </Link>
          <Link
            href="/wallet"
            className="rounded-full bg-white/10 px-4 py-3 text-sm text-white transition hover:bg-white/15"
          >
            Move funds to wallet center
          </Link>
        </div>
      </div>
    </main>
  );
}
