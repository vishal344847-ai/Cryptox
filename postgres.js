const { Pool } = require("pg");
const { DATABASE_SSL, DATABASE_URL, STORAGE_MODE } = require("./runtime-config");

let pool;

function getPool() {
  if (!DATABASE_URL) {
    return null;
  }

  if (!pool) {
    pool = new Pool({
      connectionString: DATABASE_URL,
      ssl: DATABASE_SSL ? { rejectUnauthorized: false } : false,
    });
  }

  return pool;
}

async function getPostgresStatus() {
  if (STORAGE_MODE !== "postgres") {
    return {
      enabled: false,
      connected: false,
      message: "Postgres mode is not active.",
    };
  }

  if (!DATABASE_URL) {
    return {
      enabled: true,
      connected: false,
      message: "DATABASE_URL is missing.",
    };
  }

  try {
    const currentPool = getPool();
    const result = await currentPool.query("select now() as now");
    return {
      enabled: true,
      connected: true,
      message: "Postgres connection is healthy.",
      now: result.rows[0]?.now || null,
    };
  } catch (error) {
    return {
      enabled: true,
      connected: false,
      message: error.message || "Postgres connection failed.",
    };
  }
}

module.exports = {
  getPool,
  getPostgresStatus,
};
