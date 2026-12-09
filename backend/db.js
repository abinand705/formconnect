require("dotenv").config();
const { PrismaClient } = require("@prisma/client");
const { Pool } = require("pg");
const { PrismaPg } = require("@prisma/adapter-pg");

const connectionString = process.env.DATABASE_URL;
if (!connectionString) {
  console.warn("Warning: DATABASE_URL is not set.");
}

const pool = new Pool({
  connectionString,
  max: 10,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 10000,
});

pool.on("error", (err) => {
  console.error("Unexpected PostgreSQL pool error:", err);
});

const adapter = new PrismaPg(pool, {
  disposeExternalPool: true,
  onConnectionError: (err) => {
    console.error("PostgreSQL connection error:", err);
  },
});

const prisma = new PrismaClient({ adapter });

module.exports = prisma;
