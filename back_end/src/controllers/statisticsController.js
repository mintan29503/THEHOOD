const statisticsService = require("../services/statisticsService");

const getStatistics = async (req, res) => {
  try {
    const { startDate, endDate, type } = req.query;

    if (!startDate || !endDate || !type) {
      return res.status(400).json({
        message: "Thiếu tham số: startDate, endDate và type là bắt buộc",
      });
    }

    let stats;

    switch (type) {
      case "daily":
        stats = await statisticsService.getDailyStats(startDate, endDate);
        break;
      case "weekly":
        stats = await statisticsService.getWeeklyStats(startDate, endDate);
        break;
      case "monthly":
        stats = await statisticsService.getMonthlyStats(startDate, endDate);
        break;
      default:
        return res.status(400).json({
          message:
            "Loại thống kê không hợp lệ. Chỉ hỗ trợ: daily, weekly, monthly",
        });
    }

    res.json(stats);
  } catch (error) {
    console.error("Lỗi khi lấy thống kê:", error);
    res.status(500).json({ message: error.message });
  }
};

const getDashboardSummary = async (req, res) => {
  try {
    const today = new Date();
    const { month = today.getMonth() + 1, year = today.getFullYear() } =
      req.query;

    const summary = await statisticsService.getDashboardSummary(month, year);
    res.json(summary);
  } catch (error) {
    console.error("Lỗi khi lấy tổng quan dashboard:", error);
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  getStatistics,
  getDashboardSummary,
};
