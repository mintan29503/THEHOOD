const express = require("express");
const authMiddleware = require("../middleware/authMiddleware");
const adminMiddleware = require("../middleware/adminMiddleware");
const staffMiddleware = require("../middleware/staffMiddleware");
const statisticsController = require("../controllers/statisticsController");
const router = express.Router();

router.get(
  "/statistics",
  authMiddleware,
  staffMiddleware,
  statisticsController.getStatistics
);

router.get(
  "/dashboard-summary",
  authMiddleware,
  staffMiddleware,
  statisticsController.getDashboardSummary
);

module.exports = router;
