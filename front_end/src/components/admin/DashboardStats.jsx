import React, { useState, useEffect } from "react";
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  AreaChart,
  Area,
} from "recharts";
import axios from "@/utils/axios.customize";
import { format } from "date-fns";
import { Select, SelectItem, Spinner } from "@heroui/react";

const DashboardStats = () => {
  const currentDate = new Date();
  const currentMonth = currentDate.getMonth() + 1;
  const currentYear = currentDate.getFullYear();

  const [statsData, setStatsData] = useState([]);
  const [summary, setSummary] = useState({
    dailyRevenue: 0,
    totalOrders: 0,
    completedOrders: 0,
    totalProducts: 0,
  });
  const [loading, setLoading] = useState(true);
  const [selectedMonth, setSelectedMonth] = useState(currentMonth.toString());
  const [selectedYear, setSelectedYear] = useState(currentYear.toString());

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);

        const monthNumber = parseInt(selectedMonth);
        const yearNumber = parseInt(selectedYear);

        const startDate = new Date(yearNumber, monthNumber - 1, 1);
        const lastDay = new Date(yearNumber, monthNumber, 0).getDate();
        const endDate = new Date(yearNumber, monthNumber - 1, lastDay);

        const formattedStartDate = format(startDate, "yyyy-MM-dd");
        const formattedEndDate = format(endDate, "yyyy-MM-dd");

        console.log(
          "Fetching data for:",
          formattedStartDate,
          "to",
          formattedEndDate
        );

        const statsResponse = await axios.get("/api/statistics", {
          params: {
            startDate: formattedStartDate,
            endDate: formattedEndDate,
            type: "daily",
          },
          withCredentials: true,
        });

        if (statsResponse.data && statsResponse.data.length > 0) {
          console.log(
            "Sample revenue data:",
            statsResponse.data
              .map((item) => `${item.date}: ${item.doanhThu}`)
              .join(", ")
          );
        }

        const summaryResponse = await axios.get("/api/dashboard-summary", {
          params: {
            month: selectedMonth,
            year: selectedYear,
          },
          withCredentials: true,
        });

        setStatsData(statsResponse.data);
        setSummary(summaryResponse.data);
      } catch (error) {
        console.error("Lỗi khi lấy dữ liệu thống kê:", error);
        setStatsData([]);
        setSummary({
          monthlyRevenue: 0,
          totalOrders: 0,
          completedOrders: 0,
          totalProducts: 0,
        });
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [selectedMonth, selectedYear]);

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat("vi-VN", {
      style: "currency",
      currency: "VND",
    }).format(amount);
  };

  const handleMonthChange = (value) => {
    console.log("Month changed to:", value);
    setSelectedMonth(value);
  };

  const handleYearChange = (value) => {
    console.log("Year changed to:", value);
    setSelectedYear(value);
  };

  const months = [
    { value: "1", label: "Tháng 1" },
    { value: "2", label: "Tháng 2" },
    { value: "3", label: "Tháng 3" },
    { value: "4", label: "Tháng 4" },
    { value: "5", label: "Tháng 5" },
    { value: "6", label: "Tháng 6" },
    { value: "7", label: "Tháng 7" },
    { value: "8", label: "Tháng 8" },
    { value: "9", label: "Tháng 9" },
    { value: "10", label: "Tháng 10" },
    { value: "11", label: "Tháng 11" },
    { value: "12", label: "Tháng 12" },
  ];

  const years = [
    { value: currentYear.toString(), label: currentYear.toString() },
    {
      value: (currentYear - 1).toString(),
      label: (currentYear - 1).toString(),
    },
    {
      value: (currentYear - 2).toString(),
      label: (currentYear - 2).toString(),
    },
  ];

  console.log("Stats data:", statsData);
  console.log("Summary data:", summary);

  return (
    <div className="p-4">
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        <div className="bg-white p-4 rounded-lg shadow">
          <h3 className="text-sm text-gray-500 ">Doanh thu theo tháng </h3>
          <p className="text-2xl font-bold ">
            {formatCurrency(summary.monthlyRevenue)}
          </p>
        </div>
        <div className="bg-white p-4 rounded-lg shadow">
          <h3 className="text-sm text-gray-500">Tổng đơn hàng theo tháng </h3>
          <p className="text-2xl font-bold">{summary.totalOrders}</p>
        </div>
        <div className="bg-white p-4 rounded-lg shadow">
          <h3 className="text-sm text-gray-500">
            Đơn hàng hoàn thành theo tháng{" "}
          </h3>
          <p className="text-2xl font-bold">{summary.completedOrders}</p>
        </div>
        <div className="bg-white p-4 rounded-lg shadow">
          <h3 className="text-sm text-gray-500">Sản phẩm đã bán theo tháng </h3>
          <p className="text-2xl font-bold">{summary.totalProducts}</p>
        </div>
      </div>

      <div className="flex flex-wrap gap-4 mb-4 bg-white p-4 rounded-lg shadow">
        <div className="flex items-center">
          <span className="mr-2 font-medium">Chọn tháng:</span>
          <Select
            selectedKeys={[selectedMonth]}
            onSelectionChange={(keys) => {
              const selectedKey = Array.from(keys)[0];
              if (selectedKey) {
                handleMonthChange(selectedKey);
              }
            }}
            className="w-40"
          >
            {months.map((month) => (
              <SelectItem key={month.value} value={month.value}>
                {month.label}
              </SelectItem>
            ))}
          </Select>

          <span className="mx-4 font-medium">Năm:</span>
          <Select
            selectedKeys={[selectedYear]}
            onSelectionChange={(keys) => {
              const selectedKey = Array.from(keys)[0];
              if (selectedKey) {
                handleYearChange(selectedKey);
              }
            }}
            className="w-32"
          >
            {years.map((year) => (
              <SelectItem key={year.value} value={year.value}>
                {year.label}
              </SelectItem>
            ))}
          </Select>
        </div>
      </div>

      {loading ? (
        <div className="flex justify-center items-center h-screen">
          <Spinner />
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-white p-4 rounded-lg shadow">
            <h3 className="text-lg font-semibold mb-4">
              Thống kê doanh thu theo ngày
            </h3>
            <ResponsiveContainer width="100%" height={300}>
              <AreaChart data={statsData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="date" />
                <YAxis
                  domain={[0, "auto"]}
                  tickFormatter={(value) =>
                    value >= 1000000
                      ? `${(value / 1000000).toFixed(0)}M`
                      : value >= 1000
                      ? `${(value / 1000).toFixed(0)}K`
                      : value
                  }
                />
                <Tooltip formatter={(value) => formatCurrency(value)} />
                <Legend />
                <Area
                  type="monotone"
                  dataKey="doanhThu"
                  stroke="#8884d8"
                  fill="#8884d8"
                  fillOpacity={0.3}
                  name="Doanh thu"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>

          <div className="bg-white p-4 rounded-lg shadow">
            <h3 className="text-lg font-semibold mb-4">
              Thống kê sản phẩm bán ra theo ngày
            </h3>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={statsData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="date" />
                <YAxis
                  domain={[0, "auto"]}
                  tickFormatter={(value) =>
                    value >= 1000000
                      ? `${(value / 1000000).toFixed(0)}M`
                      : value >= 1000
                      ? `${(value / 1000).toFixed(0)}K`
                      : value
                  }
                />
                <Tooltip />
                <Legend />
                <Bar
                  dataKey="soLuongSanPham"
                  fill="#F18DF2"
                  name="Số lượng sản phẩm"
                />
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div className="bg-white p-4 rounded-lg shadow">
            <h3 className="text-lg font-semibold mb-4">
              Thống kê đơn hàng theo ngày
            </h3>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={statsData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="date" />
                <YAxis
                  domain={[0, "auto"]}
                  tickFormatter={(value) =>
                    value >= 1000000
                      ? `${(value / 1000000).toFixed(0)}M`
                      : value >= 1000
                      ? `${(value / 1000).toFixed(0)}K`
                      : value
                  }
                />
                <Tooltip />
                <Legend />
                <Line
                  type="monotone"
                  dataKey="donHang"
                  stroke="#ff7300"
                  name="Số đơn hàng"
                />
              </LineChart>
            </ResponsiveContainer>
          </div>

          <div className="bg-white p-4 rounded-lg shadow">
            <h3 className="text-lg font-semibold mb-4">
              So sánh doanh thu và đơn hàng
            </h3>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={statsData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="date" />
                <YAxis
                  yAxisId="left"
                  domain={[0, "auto"]}
                  tickFormatter={(value) =>
                    value >= 1000000
                      ? `${(value / 1000000).toFixed(0)}M`
                      : value >= 1000
                      ? `${(value / 1000).toFixed(0)}K`
                      : value
                  }
                />
                <YAxis
                  yAxisId="right"
                  orientation="right"
                  domain={[0, "auto"]}
                  tickFormatter={(value) =>
                    value >= 1000000
                      ? `${(value / 1000000).toFixed(0)}M`
                      : value >= 1000
                      ? `${(value / 1000).toFixed(0)}K`
                      : value
                  }
                />
                <Tooltip
                  formatter={(value, name) => {
                    if (name === "Doanh thu") {
                      console.log(`Formatting revenue value: ${value}`);
                      return formatCurrency(value);
                    }
                    return value;
                  }}
                />
                <Legend />
                <Line
                  yAxisId="left"
                  type="monotone"
                  dataKey="doanhThu"
                  stroke="#8884d8"
                  name="Doanh thu"
                />
                <Line
                  yAxisId="right"
                  type="monotone"
                  dataKey="donHang"
                  stroke="#ff7300"
                  name="Số đơn hàng"
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}
    </div>
  );
};

export default DashboardStats;
