"use client";

import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

export function PipelineFunnelChart({ data }: { data: { stage: string; count: number }[] }) {
  return (
    <ResponsiveContainer width="100%" height={220}>
      <BarChart data={data} layout="vertical" margin={{ top: 0, right: 20, left: 0, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 4" stroke="#E7E4DC" horizontal={false} />
        <XAxis type="number" hide />
        <YAxis
          type="category"
          dataKey="stage"
          tickLine={false}
          axisLine={false}
          width={100}
          tick={{ fontSize: 11, fill: "#1F2430" }}
        />
        <Tooltip
          cursor={{ fill: "rgba(16,24,40,.04)" }}
          contentStyle={{ borderRadius: 10, border: "1px solid #E7E4DC", fontSize: 12 }}
        />
        <Bar dataKey="count" fill="#101828" radius={[0, 6, 6, 0]} barSize={18} />
      </BarChart>
    </ResponsiveContainer>
  );
}
