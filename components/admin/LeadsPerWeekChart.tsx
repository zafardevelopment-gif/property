"use client";

import { Bar, BarChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

export function LeadsPerWeekChart({ data }: { data: { week: string; count: number }[] }) {
  return (
    <ResponsiveContainer width="100%" height={180}>
      <BarChart data={data} margin={{ top: 20, right: 8, left: -20, bottom: 0 }}>
        <XAxis
          dataKey="week"
          tickLine={false}
          axisLine={false}
          tick={{ fontSize: 10, fill: "#6B7280", fontFamily: "JetBrains Mono" }}
        />
        <YAxis hide />
        <Tooltip
          cursor={{ fill: "rgba(217,164,65,.08)" }}
          contentStyle={{ borderRadius: 10, border: "1px solid #E7E4DC", fontSize: 12 }}
        />
        <Bar dataKey="count" fill="#D9A441" radius={[6, 6, 0, 0]} />
      </BarChart>
    </ResponsiveContainer>
  );
}
