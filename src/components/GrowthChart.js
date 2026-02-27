"use client";

import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip } from "recharts";

export default function GrowthChart({ data }) {
  if (!data || data.length === 0) {
    return (
      <div className="flex items-center justify-center h-full text-gray-500 text-sm">
        No growth data available
      </div>
    );
  }

  const chartData = data
    .sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt))
    .map((d) => ({
      date: new Date(d.createdAt).toLocaleDateString(),
      height: d.height,
      width: d.width,
    }));

  return (
    <ResponsiveContainer width="100%" height="100%">
      <AreaChart data={chartData}>
        <defs>
          <linearGradient id="colorHeight" x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor="#438043" stopOpacity={0.3} />
            <stop offset="95%" stopColor="#438043" stopOpacity={0} />
          </linearGradient>
        </defs>
        <CartesianGrid strokeDasharray="3 3" stroke="#f3f4f6" vertical={false} />
        <XAxis 
          dataKey="date" 
          stroke="#9ca3af" 
          fontSize={10} 
          tickLine={false} 
          axisLine={false} 
        />
        <YAxis 
          stroke="#9ca3af" 
          fontSize={10} 
          tickLine={false} 
          axisLine={false} 
          unit="cm" 
        />
        <Tooltip
          contentStyle={{
            backgroundColor: "#fff",
            border: "1px solid #e5e7eb",
            borderRadius: "12px",
            color: "#1e381e",
            boxShadow: "0 4px 6px -1px rgb(0 0 0 / 0.1)",
          }}
          itemStyle={{ color: "#438043" }}
        />

        <Area
          type="monotone"
          dataKey="height"
          stroke="#4ade80"
          fillOpacity={1}
          fill="url(#colorHeight)"
          strokeWidth={2}
        />
        <Area
          type="monotone"
          dataKey="width"
          stroke="#22c55e"
          fill="transparent"
          strokeWidth={1}
          strokeDasharray="5 5"
        />
      </AreaChart>
    </ResponsiveContainer>
  );
}
