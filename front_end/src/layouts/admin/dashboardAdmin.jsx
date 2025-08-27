import React from "react";
import DashboardStats from "@/components/admin/DashboardStats";

export const DashBoardAdmin = () => {
  return (
    <div className="container mx-auto">
      <h2 className="text-2xl font-bold mb-6 p-4">Thống kê bán hàng</h2>
      <DashboardStats />
    </div>
  );
};
