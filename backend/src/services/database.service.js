const prisma = require("./prisma.service");

const DATABASE_ERROR_CODES = new Set([
  "P1000",
  "P1001",
  "P1002",
  "P1003",
  "P1017",
  "P2021",
  "P2022",
  "P2024",
]);

function isDatabaseUnavailable(error) {
  if (!error) {
    return false;
  }

  if (DATABASE_ERROR_CODES.has(error.code)) {
    return true;
  }

  if (String(error.name || "") === "PrismaClientInitializationError") {
    return true;
  }

  const message = `${error.message || ""} ${error.cause?.message || ""}`.toLowerCase();
  return [
    "can't reach database server",
    "database server is running",
    "connection refused",
    "connection timed out",
    "server has closed the connection",
    "too many database connections",
  ].some((text) => message.includes(text));
}

function getErrorCode(error) {
  if (error?.code) {
    return String(error.code);
  }
  return error?.name === "PrismaClientInitializationError" ? "PRISMA_INIT" : "UNKNOWN";
}

async function checkDatabaseConnection() {
  const startedAt = Date.now();
  const configuredTimeout = Number(process.env.DB_HEALTH_TIMEOUT_MS || 3000);
  const timeoutMs = Number.isFinite(configuredTimeout)
    ? Math.min(Math.max(configuredTimeout, 250), 10000)
    : 3000;
  let timeoutId;

  const query = prisma.$queryRaw`SELECT 1`.then(() => true);
  const timeout = new Promise((resolve, reject) => {
    timeoutId = setTimeout(() => {
      const error = new Error("Database health check timed out");
      error.code = "DATABASE_TIMEOUT";
      reject(error);
    }, timeoutMs);
  });

  try {
    await Promise.race([query, timeout]);
    return {
      connected: true,
      latencyMs: Date.now() - startedAt,
    };
  } catch (error) {
    return {
      connected: false,
      latencyMs: Date.now() - startedAt,
      code: getErrorCode(error),
    };
  } finally {
    clearTimeout(timeoutId);
  }
}

module.exports = {
  checkDatabaseConnection,
  isDatabaseUnavailable,
};
