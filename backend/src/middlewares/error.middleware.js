const { isDatabaseUnavailable } = require("../services/database.service");

function errorMiddleware(error, req, res, next) {
  if (res.headersSent) {
    next(error);
    return;
  }

  const databaseUnavailable = isDatabaseUnavailable(error);
  if (databaseUnavailable) {
    console.error(`[database] unavailable (${error.code || error.name || "unknown"})`);
  } else {
    console.error(error);
  }

  const payload = {
    error: true,
    message: databaseUnavailable
      ? "데이터베이스에 연결할 수 없습니다. 잠시 후 다시 시도해주세요."
      : error.message || "서버가 요청을 처리하지 못했습니다.",
  };

  if (error.categories) {
    payload.categories = error.categories;
  }

  res.status(databaseUnavailable ? 503 : error.statusCode || 500).json(payload);
}

module.exports = errorMiddleware;
