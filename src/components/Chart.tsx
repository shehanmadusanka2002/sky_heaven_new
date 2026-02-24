import React from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";

const MonthlyBalanceChart = ({ summary }: { summary: any }) => {
  const months = Object.keys(summary);
  const data = months.map((month) => ({
    name: month,
    balance_due: summary[month].balance_due,
  }));

  return (
    <ResponsiveContainer width="100%" height={400}>
      <BarChart data={data}>
        <CartesianGrid strokeDasharray="3 3" />
        <XAxis dataKey="name" />
        <YAxis />
        <Tooltip />
        <Legend />
        <Bar dataKey="balance_due" fill="#82ca9d" name="Revenue" />
      </BarChart>
    </ResponsiveContainer>
  );
};

export default MonthlyBalanceChart;
