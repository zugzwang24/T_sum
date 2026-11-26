const express = require("express");
const { getHealth } = require("../controllers/health.controller");
const asyncHandler = require("../middlewares/asyncHandler.middleware");

const router = express.Router();

router.get("/", asyncHandler(getHealth));
router.get("/health", asyncHandler(getHealth));
router.get("/api/health", asyncHandler(getHealth));

module.exports = router;

