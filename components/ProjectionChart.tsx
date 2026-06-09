"use client";

import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { aud } from "@/lib/format";

interface Point {
  age: number;
  balance: number;
}

export function ProjectionChart({
  yourSeries,
  evenSeries,
}: {
  yourSeries: Point[];
  evenSeries: Point[];
}) {
  const data = yourSeries.map((p, i) => ({
    age: p.age,
    you: p.balance,
    even: evenSeries[i]?.balance ?? null,
  }));

  return (
    <div className="h-72 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
          <defs>
            <linearGradient id="gEven" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#C2563B" stopOpacity={0.18} />
              <stop offset="100%" stopColor="#C2563B" stopOpacity={0} />
            </linearGradient>
            <linearGradient id="gYou" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#2E3A31" stopOpacity={0.22} />
              <stop offset="100%" stopColor="#2E3A31" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid stroke="#E5DACB" strokeDasharray="3 3" vertical={false} />
          <XAxis
            dataKey="age"
            tickFormatter={(v) => `${v}`}
            tick={{ fill: "#6B6760", fontSize: 12 }}
            tickLine={false}
            axisLine={{ stroke: "#E5DACB" }}
            minTickGap={24}
          />
          <YAxis
            tickFormatter={(v) => aud(v, { compact: true })}
            tick={{ fill: "#6B6760", fontSize: 12 }}
            tickLine={false}
            axisLine={false}
            width={56}
          />
          <Tooltip
            formatter={(v: number, name) => [
              aud(v),
              name === "even" ? "Even path" : "Your path",
            ]}
            labelFormatter={(l) => `Age ${l}`}
            contentStyle={{
              borderRadius: 12,
              border: "1px solid #E5DACB",
              background: "#fff",
              fontSize: 13,
            }}
          />
          <Area
            type="monotone"
            dataKey="even"
            stroke="#C2563B"
            strokeWidth={2}
            strokeDasharray="5 4"
            fill="url(#gEven)"
          />
          <Area
            type="monotone"
            dataKey="you"
            stroke="#2E3A31"
            strokeWidth={2.5}
            fill="url(#gYou)"
          />
        </AreaChart>
      </ResponsiveContainer>
      <div className="mt-2 flex items-center justify-center gap-6 text-xs text-muted">
        <span className="flex items-center gap-2">
          <span className="h-2.5 w-4 rounded-full bg-sage" /> Your path
        </span>
        <span className="flex items-center gap-2">
          <span className="h-0.5 w-4 border-t-2 border-dashed border-terra" /> Even
          path
        </span>
      </div>
    </div>
  );
}
