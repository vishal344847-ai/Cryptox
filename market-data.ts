export type MarketSummary = {
  symbol: string;
  price: string;
  change: string;
  volume: string;
  trend: "up" | "down";
  high: string;
  low: string;
  turnover: string;
};

export type MarketTerminalData = {
  symbol: string;
  baseAsset: string;
  quoteAsset: string;
  markPrice: string;
  indexPrice: string;
  fundingRate: string;
  change: string;
  volume: string;
  high: string;
  low: string;
  turnover: string;
  sentiment: string;
  watchlistTag: string;
  recentTrades: Array<{
    price: string;
    amount: string;
    side: "buy" | "sell";
    time: string;
  }>;
  orderBook: {
    asks: string[][];
    bids: string[][];
  };
};

export type MarketFeedMeta = {
  mode: string;
  provider: string;
};

export const marketSummaries: MarketSummary[] = [
  {
    symbol: "BTC-USDT",
    price: "68,420.10",
    change: "+2.34%",
    volume: "128.4M",
    trend: "up",
    high: "69,125.00",
    low: "66,840.40",
    turnover: "2.84B",
  },
  {
    symbol: "ETH-USDT",
    price: "3,420.80",
    change: "+1.28%",
    volume: "84.1M",
    trend: "up",
    high: "3,488.00",
    low: "3,332.15",
    turnover: "1.46B",
  },
  {
    symbol: "BNB-USDT",
    price: "612.30",
    change: "-0.84%",
    volume: "41.7M",
    trend: "down",
    high: "620.90",
    low: "603.50",
    turnover: "480.2M",
  },
  {
    symbol: "SOL-USDT",
    price: "172.55",
    change: "+4.91%",
    volume: "59.3M",
    trend: "up",
    high: "176.20",
    low: "164.80",
    turnover: "690.8M",
  },
  {
    symbol: "XRP-USDT",
    price: "0.642",
    change: "-1.12%",
    volume: "18.6M",
    trend: "down",
    high: "0.658",
    low: "0.631",
    turnover: "124.6M",
  },
  {
    symbol: "DOGE-USDT",
    price: "0.174",
    change: "+3.08%",
    volume: "22.9M",
    trend: "up",
    high: "0.179",
    low: "0.166",
    turnover: "182.4M",
  },
];

export const marketTerminalMap: Record<string, MarketTerminalData> = {
  "BTC-USDT": {
    symbol: "BTC-USDT",
    baseAsset: "BTC",
    quoteAsset: "USDT",
    markPrice: "68,420.10",
    indexPrice: "68,405.40",
    fundingRate: "0.0100%",
    change: "+2.34%",
    volume: "128.4M",
    high: "69,125.00",
    low: "66,840.40",
    turnover: "2.84B",
    sentiment: "Strong buyer control above 68k support",
    watchlistTag: "Tier-1 momentum",
    recentTrades: [
      { price: "68,421.00", amount: "0.084", side: "buy", time: "12:18:04" },
      { price: "68,420.40", amount: "0.211", side: "sell", time: "12:17:58" },
      { price: "68,419.90", amount: "0.056", side: "buy", time: "12:17:42" },
      { price: "68,418.70", amount: "0.143", side: "buy", time: "12:17:21" },
      { price: "68,417.80", amount: "0.308", side: "sell", time: "12:17:06" },
    ],
    orderBook: {
      asks: [
        ["68,430.20", "0.182", "12.45K"],
        ["68,429.10", "0.095", "6.49K"],
        ["68,427.80", "0.260", "17.79K"],
        ["68,425.50", "0.084", "5.75K"],
      ],
      bids: [
        ["68,419.90", "0.145", "9.92K"],
        ["68,418.40", "0.204", "13.95K"],
        ["68,417.10", "0.122", "8.34K"],
        ["68,415.70", "0.301", "20.58K"],
      ],
    },
  },
  "ETH-USDT": {
    symbol: "ETH-USDT",
    baseAsset: "ETH",
    quoteAsset: "USDT",
    markPrice: "3,420.80",
    indexPrice: "3,418.15",
    fundingRate: "0.0075%",
    change: "+1.28%",
    volume: "84.1M",
    high: "3,488.00",
    low: "3,332.15",
    turnover: "1.46B",
    sentiment: "Rotation flow remains healthy with buyers near dips",
    watchlistTag: "Core smart-contract pair",
    recentTrades: [
      { price: "3,421.20", amount: "1.26", side: "buy", time: "12:18:10" },
      { price: "3,420.80", amount: "0.74", side: "sell", time: "12:17:52" },
      { price: "3,419.60", amount: "2.40", side: "buy", time: "12:17:28" },
      { price: "3,418.90", amount: "0.95", side: "sell", time: "12:17:12" },
      { price: "3,417.70", amount: "1.10", side: "buy", time: "12:16:59" },
    ],
    orderBook: {
      asks: [
        ["3,422.50", "2.10", "7.19K"],
        ["3,421.80", "1.44", "4.93K"],
        ["3,421.10", "0.92", "3.14K"],
        ["3,420.90", "1.61", "5.51K"],
      ],
      bids: [
        ["3,420.70", "1.82", "6.22K"],
        ["3,420.40", "0.77", "2.63K"],
        ["3,419.90", "2.12", "7.25K"],
        ["3,419.50", "1.08", "3.69K"],
      ],
    },
  },
  "BNB-USDT": {
    symbol: "BNB-USDT",
    baseAsset: "BNB",
    quoteAsset: "USDT",
    markPrice: "612.30",
    indexPrice: "612.05",
    fundingRate: "0.0040%",
    change: "-0.84%",
    volume: "41.7M",
    high: "620.90",
    low: "603.50",
    turnover: "480.2M",
    sentiment: "Short-term weakness but still above core structure",
    watchlistTag: "Exchange beta pair",
    recentTrades: [
      { price: "612.45", amount: "8.4", side: "sell", time: "12:18:03" },
      { price: "612.30", amount: "6.1", side: "buy", time: "12:17:44" },
      { price: "612.10", amount: "3.8", side: "sell", time: "12:17:18" },
      { price: "611.95", amount: "5.7", side: "buy", time: "12:17:02" },
      { price: "611.70", amount: "4.2", side: "sell", time: "12:16:46" },
    ],
    orderBook: {
      asks: [
        ["612.60", "5.10", "3.12K"],
        ["612.55", "4.36", "2.67K"],
        ["612.48", "6.82", "4.18K"],
        ["612.40", "3.90", "2.39K"],
      ],
      bids: [
        ["612.28", "4.88", "2.99K"],
        ["612.22", "5.31", "3.25K"],
        ["612.10", "6.04", "3.70K"],
        ["612.00", "3.61", "2.21K"],
      ],
    },
  },
  "SOL-USDT": {
    symbol: "SOL-USDT",
    baseAsset: "SOL",
    quoteAsset: "USDT",
    markPrice: "172.55",
    indexPrice: "172.44",
    fundingRate: "0.0130%",
    change: "+4.91%",
    volume: "59.3M",
    high: "176.20",
    low: "164.80",
    turnover: "690.8M",
    sentiment: "Momentum leaders still rewarding breakout entries",
    watchlistTag: "High-volatility mover",
    recentTrades: [
      { price: "172.62", amount: "12.4", side: "buy", time: "12:18:06" },
      { price: "172.55", amount: "8.6", side: "buy", time: "12:17:49" },
      { price: "172.48", amount: "10.2", side: "sell", time: "12:17:30" },
      { price: "172.31", amount: "14.0", side: "buy", time: "12:17:11" },
      { price: "172.18", amount: "9.5", side: "sell", time: "12:16:55" },
    ],
    orderBook: {
      asks: [
        ["172.70", "18.1", "3.12K"],
        ["172.66", "15.3", "2.64K"],
        ["172.61", "11.4", "1.96K"],
        ["172.58", "9.8", "1.69K"],
      ],
      bids: [
        ["172.53", "13.5", "2.32K"],
        ["172.49", "17.1", "2.95K"],
        ["172.45", "12.0", "2.07K"],
        ["172.40", "10.6", "1.83K"],
      ],
    },
  },
  "XRP-USDT": {
    symbol: "XRP-USDT",
    baseAsset: "XRP",
    quoteAsset: "USDT",
    markPrice: "0.642",
    indexPrice: "0.641",
    fundingRate: "0.0030%",
    change: "-1.12%",
    volume: "18.6M",
    high: "0.658",
    low: "0.631",
    turnover: "124.6M",
    sentiment: "Range-bound with sharp mean-reversion trades",
    watchlistTag: "Range market",
    recentTrades: [
      { price: "0.642", amount: "1420", side: "sell", time: "12:18:01" },
      { price: "0.641", amount: "980", side: "buy", time: "12:17:39" },
      { price: "0.641", amount: "760", side: "sell", time: "12:17:15" },
      { price: "0.640", amount: "1180", side: "buy", time: "12:16:57" },
      { price: "0.640", amount: "1520", side: "sell", time: "12:16:44" },
    ],
    orderBook: {
      asks: [
        ["0.643", "3200", "2.05K"],
        ["0.643", "2700", "1.73K"],
        ["0.642", "2400", "1.54K"],
        ["0.642", "1900", "1.22K"],
      ],
      bids: [
        ["0.641", "2600", "1.67K"],
        ["0.641", "3100", "1.99K"],
        ["0.640", "2800", "1.79K"],
        ["0.640", "3500", "2.24K"],
      ],
    },
  },
  "DOGE-USDT": {
    symbol: "DOGE-USDT",
    baseAsset: "DOGE",
    quoteAsset: "USDT",
    markPrice: "0.174",
    indexPrice: "0.173",
    fundingRate: "0.0160%",
    change: "+3.08%",
    volume: "22.9M",
    high: "0.179",
    low: "0.166",
    turnover: "182.4M",
    sentiment: "Retail-led momentum with fast reversals",
    watchlistTag: "Fast trader favorite",
    recentTrades: [
      { price: "0.174", amount: "6200", side: "buy", time: "12:18:07" },
      { price: "0.174", amount: "4100", side: "sell", time: "12:17:46" },
      { price: "0.173", amount: "5800", side: "buy", time: "12:17:24" },
      { price: "0.173", amount: "3900", side: "sell", time: "12:17:05" },
      { price: "0.173", amount: "7200", side: "buy", time: "12:16:47" },
    ],
    orderBook: {
      asks: [
        ["0.174", "7400", "1.29K"],
        ["0.174", "5600", "0.98K"],
        ["0.174", "4800", "0.84K"],
        ["0.174", "3900", "0.68K"],
      ],
      bids: [
        ["0.173", "5200", "0.91K"],
        ["0.173", "6100", "1.06K"],
        ["0.173", "4500", "0.78K"],
        ["0.173", "3700", "0.64K"],
      ],
    },
  },
};

export function getMarketTerminal(symbol: string) {
  return marketTerminalMap[symbol] ?? marketTerminalMap["BTC-USDT"];
}
