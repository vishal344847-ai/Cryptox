const fs = require("fs");
const path = require("path");

function loadEnvFile() {
  const envPath = path.join(__dirname, "..", "..", ".env");

  if (!fs.existsSync(envPath)) {
    return;
  }

  const content = fs.readFileSync(envPath, "utf8");

  for (const line of content.split(/\r?\n/)) {
    const trimmed = line.trim();

    if (!trimmed || trimmed.startsWith("#")) {
      continue;
    }

    const separatorIndex = trimmed.indexOf("=");

    if (separatorIndex === -1) {
      continue;
    }

    const key = trimmed.slice(0, separatorIndex).trim();
    const value = trimmed.slice(separatorIndex + 1).trim();

    if (key && process.env[key] === undefined) {
      process.env[key] = value;
    }
  }
}

loadEnvFile();

const PORT = process.env.PORT || 4000;
const STORAGE_MODE = process.env.STORAGE_MODE || "json";
const DATABASE_URL = process.env.DATABASE_URL || "";
const DATABASE_SSL = process.env.DATABASE_SSL === "true";
const APP_ENV = process.env.APP_ENV || "development";
const MARKET_DATA_MODE = process.env.MARKET_DATA_MODE || "simulated";
const MARKET_DATA_PROVIDER = process.env.MARKET_DATA_PROVIDER || "binance";
const APP_BASE_URL = process.env.APP_BASE_URL || "";
const UPLOAD_STORAGE_MODE = process.env.UPLOAD_STORAGE_MODE || "local";
const PUBLIC_ASSET_BASE_URL = process.env.PUBLIC_ASSET_BASE_URL || "";

function getRuntimeConfig() {
  return {
    appEnv: APP_ENV,
    storageMode: STORAGE_MODE,
    hasDatabaseUrl: Boolean(DATABASE_URL),
    databaseSsl: DATABASE_SSL,
    marketDataMode: MARKET_DATA_MODE,
    marketDataProvider: MARKET_DATA_PROVIDER,
    uploadStorageMode: UPLOAD_STORAGE_MODE,
    hasAppBaseUrl: Boolean(APP_BASE_URL || PUBLIC_ASSET_BASE_URL),
  };
}

module.exports = {
  APP_ENV,
  PORT,
  STORAGE_MODE,
  DATABASE_URL,
  DATABASE_SSL,
  MARKET_DATA_MODE,
  MARKET_DATA_PROVIDER,
  APP_BASE_URL,
  UPLOAD_STORAGE_MODE,
  PUBLIC_ASSET_BASE_URL,
  getRuntimeConfig,
};
