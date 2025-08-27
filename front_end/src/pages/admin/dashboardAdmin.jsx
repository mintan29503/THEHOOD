import React from "react";
import DashboardStats from "@/components/admin/DashboardStats";

const DashboardAdmin = () => {
  return (
    <div className="container mx-auto p-4">
      <h2 className="text-2xl font-bold mb-6">Thống kê bán hàng</h2>
      <DashboardStats />
    </div>
  );
};

export default DashboardAdmin;
