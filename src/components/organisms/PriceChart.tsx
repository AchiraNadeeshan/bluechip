"use client";

import { useQuery } from "convex/react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { api } from "../../../convex/_generated/api";
import { Id } from "../../../convex/_generated/dataModel";

interface PriceChartProps {
  stockId: Id<"stocks">;
}

export const PriceChart = ({ stockId }: PriceChartProps) => {
  const priceHistory = useQuery(api.priceHistory.listByStock, { stockId });

  return (
    <div style={{ width: "100%", height: 300 }}>
      <ResponsiveContainer>
        <LineChart data={priceHistory}>
          <XAxis
            dataKey="timestamp"
            tickFormatter={(time) => new Date(time).toLocaleTimeString()}
          />
          <YAxis />
          <Tooltip
            labelFormatter={(time) => new Date(time).toLocaleString()}
            formatter={(value: number) => [
              `$${value.toFixed(2)}`,
              "Price",
            ]}
          />
          <Line
            type="monotone"
            dataKey="price"
            stroke="#FF8C00"
            dot={false}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
};
