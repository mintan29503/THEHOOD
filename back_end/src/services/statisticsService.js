const Order = require("../models/Order");
const OrderItem = require("../models/OrderItem");
const mongoose = require("mongoose");

// Hàm lấy thống kê doanh thu và số lượng sản phẩm bán ra theo ngày
const getDailyStats = async (startDate, endDate) => {
  try {
    // Chuyển đổi startDate và endDate thành đối tượng Date
    const start = new Date(startDate);
    const end = new Date(endDate);

    // Thống kê doanh thu theo ngày
    const revenueStat = await Order.aggregate([
      {
        $match: {
          status: { $in: ["Delivered", "Shipped"] }, // Chỉ tính các đơn hàng đã giao hoặc đang giao
          orderDate: { $gte: start, $lte: end },
        },
      },
      {
        $group: {
          _id: {
            day: { $dayOfMonth: "$orderDate" },
            month: { $month: "$orderDate" },
            year: { $year: "$orderDate" },
          },
          doanhThu: { $sum: "$totalAmount" },
          donHang: { $sum: 1 },
        },
      },
      {
        $sort: { "_id.year": 1, "_id.month": 1, "_id.day": 1 },
      },
    ]);

    // Thống kê số lượng sản phẩm bán ra theo ngày
    const productStat = await OrderItem.aggregate([
      {
        $lookup: {
          from: "orders",
          localField: "orderId",
          foreignField: "_id",
          as: "order",
        },
      },
      {
        $unwind: "$order",
      },
      {
        $match: {
          "order.status": { $in: ["Delivered"] },
          "order.orderDate": { $gte: start, $lte: end },
        },
      },
      {
        $group: {
          _id: {
            day: { $dayOfMonth: "$order.orderDate" },
            month: { $month: "$order.orderDate" },
            year: { $year: "$order.orderDate" },
          },
          soLuongSanPham: { $sum: "$quantity" },
        },
      },
      {
        $sort: { "_id.year": 1, "_id.month": 1, "_id.day": 1 },
      },
    ]);

    const result = revenueStat.map((item) => {
      const date = `${item._id.day}/${item._id.month}/${item._id.year}`;
      const productItem = productStat.find(
        (p) =>
          p._id.day === item._id.day &&
          p._id.month === item._id.month &&
          p._id.year === item._id.year
      );

      return {
        date,
        doanhThu: item.doanhThu,
        donHang: item.donHang,
        soLuongSanPham: productItem ? productItem.soLuongSanPham : 0,
      };
    });

    return result;
  } catch (error) {
    throw new Error("Lỗi khi lấy thống kê theo ngày: " + error.message);
  }
};

const getWeeklyStats = async (startDate, endDate) => {
  try {
    const start = new Date(startDate);
    const end = new Date(endDate);

    const revenueStat = await Order.aggregate([
      {
        $match: {
          status: { $in: ["Delivered", "Shipped"] },
          orderDate: { $gte: start, $lte: end },
        },
      },
      {
        $group: {
          _id: {
            week: { $week: "$orderDate" },
            year: { $year: "$orderDate" },
          },
          doanhThu: { $sum: "$totalAmount" },
          donHang: { $sum: 1 },
          firstDay: { $min: "$orderDate" },
        },
      },
      {
        $sort: { "_id.year": 1, "_id.week": 1 },
      },
    ]);

    const productStat = await OrderItem.aggregate([
      {
        $lookup: {
          from: "orders",
          localField: "orderId",
          foreignField: "_id",
          as: "order",
        },
      },
      {
        $unwind: "$order",
      },
      {
        $match: {
          "order.status": { $in: ["Delivered", "Shipped"] },
          "order.orderDate": { $gte: start, $lte: end },
        },
      },
      {
        $group: {
          _id: {
            week: { $week: "$order.orderDate" },
            year: { $year: "$order.orderDate" },
          },
          soLuongSanPham: { $sum: "$quantity" },
        },
      },
      {
        $sort: { "_id.year": 1, "_id.week": 1 },
      },
    ]);

    const result = revenueStat.map((item) => {
      const firstDate = new Date(item.firstDay);
      const weekLabel = `Tuần ${item._id.week}, ${item._id.year}`;

      const productItem = productStat.find(
        (p) => p._id.week === item._id.week && p._id.year === item._id.year
      );

      return {
        date: weekLabel,
        doanhThu: item.doanhThu,
        donHang: item.donHang,
        soLuongSanPham: productItem ? productItem.soLuongSanPham : 0,
      };
    });

    return result;
  } catch (error) {
    throw new Error("Lỗi khi lấy thống kê theo tuần: " + error.message);
  }
};

const getMonthlyStats = async (startDate, endDate) => {
  try {
    const start = new Date(startDate);
    const end = new Date(endDate);

    // Thống kê doanh thu theo tháng
    const revenueStat = await Order.aggregate([
      {
        $match: {
          status: { $in: ["Delivered", "Shipped"] },
          orderDate: { $gte: start, $lte: end },
        },
      },
      {
        $group: {
          _id: {
            month: { $month: "$orderDate" },
            year: { $year: "$orderDate" },
          },
          doanhThu: { $sum: "$totalAmount" },
          donHang: { $sum: 1 },
        },
      },
      {
        $sort: { "_id.year": 1, "_id.month": 1 },
      },
    ]);

    const productStat = await OrderItem.aggregate([
      {
        $lookup: {
          from: "orders",
          localField: "orderId",
          foreignField: "_id",
          as: "order",
        },
      },
      {
        $unwind: "$order",
      },
      {
        $match: {
          "order.status": { $in: ["Delivered", "Shipped"] },
          "order.orderDate": { $gte: start, $lte: end },
        },
      },
      {
        $group: {
          _id: {
            month: { $month: "$order.orderDate" },
            year: { $year: "$order.orderDate" },
          },
          soLuongSanPham: { $sum: "$quantity" },
        },
      },
      {
        $sort: { "_id.year": 1, "_id.month": 1 },
      },
    ]);

    const result = revenueStat.map((item) => {
      const monthNames = [
        "Tháng 1",
        "Tháng 2",
        "Tháng 3",
        "Tháng 4",
        "Tháng 5",
        "Tháng 6",
        "Tháng 7",
        "Tháng 8",
        "Tháng 9",
        "Tháng 10",
        "Tháng 11",
        "Tháng 12",
      ];
      const monthLabel = `${monthNames[item._id.month - 1]}, ${item._id.year}`;

      const productItem = productStat.find(
        (p) => p._id.month === item._id.month && p._id.year === item._id.year
      );

      return {
        date: monthLabel,
        doanhThu: item.doanhThu,
        donHang: item.donHang,
        soLuongSanPham: productItem ? productItem.soLuongSanPham : 0,
      };
    });

    return result;
  } catch (error) {
    throw new Error("Lỗi khi lấy thống kê theo tháng: " + error.message);
  }
};

const getDashboardSummary = async (month, year) => {
  try {
    const monthNumber = parseInt(month);
    const yearNumber = parseInt(year);

    const startOfMonth = new Date(yearNumber, monthNumber - 1, 1);
    const endOfMonth = new Date(yearNumber, monthNumber, 0);

    const [monthlyRevenue, totalOrders, completedOrders, totalProducts] =
      await Promise.all([
        Order.aggregate([
          {
            $match: {
              status: { $in: ["Delivered", "Shipped"] },
              orderDate: { $gte: startOfMonth, $lte: endOfMonth },
            },
          },
          {
            $group: {
              _id: null,
              total: { $sum: "$totalAmount" },
            },
          },
        ]),

        Order.countDocuments({
          orderDate: { $gte: startOfMonth, $lte: endOfMonth },
        }),

        Order.countDocuments({
          status: { $in: ["Delivered", "Shipped"] },
          orderDate: { $gte: startOfMonth, $lte: endOfMonth },
        }),

        OrderItem.aggregate([
          {
            $lookup: {
              from: "orders",
              localField: "orderId",
              foreignField: "_id",
              as: "order",
            },
          },
          {
            $unwind: "$order",
          },
          {
            $match: {
              "order.status": { $in: ["Delivered", "Shipped"] },
              "order.orderDate": { $gte: startOfMonth, $lte: endOfMonth },
            },
          },
          {
            $group: {
              _id: null,
              total: { $sum: "$quantity" },
            },
          },
        ]),
      ]);

    return {
      monthlyRevenue: monthlyRevenue[0]?.total || 0,
      totalOrders,
      completedOrders,
      totalProducts: totalProducts[0]?.total || 0,
    };
  } catch (error) {
    throw new Error("Lỗi khi lấy tổng quan: " + error.message);
  }
};

module.exports = {
  getDailyStats,
  getWeeklyStats,
  getMonthlyStats,
  getDashboardSummary,
};
