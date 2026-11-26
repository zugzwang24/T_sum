const { checkDatabaseConnection } = require("../services/database.service");
const { getMeta } = require("../services/dataStore.service");

async function getHealth(req, res) {
  const database = await checkDatabaseConnection();
  const meta = getMeta();

  res.json({
    status: database.connected ? "ok" : "degraded",
    database,
    data: {
      available: meta.data.totalAreas > 0,
      source: database.connected ? "database" : "csv-fallback",
      fallbackAvailable: meta.data.totalAreas > 0,
      fallbackAreaRows: meta.data.totalAreas,
    },
  });
}

module.exports = {
  getHealth,
};

