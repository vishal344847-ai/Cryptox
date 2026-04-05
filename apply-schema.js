const fs = require("fs");
const path = require("path");
const { getPool } = require("../src/lib/postgres");

async function main() {
  const pool = getPool();

  if (!pool) {
    throw new Error("DATABASE_URL is required before applying schema.");
  }

  const schemaPath = path.join(__dirname, "..", "sql", "schema.sql");
  const sql = fs.readFileSync(schemaPath, "utf8");

  await pool.query(sql);
  console.log("CryptoX schema applied successfully.");
  await pool.end();
}

main().catch((error) => {
  console.error("Schema apply failed:", error.message);
  process.exit(1);
});
