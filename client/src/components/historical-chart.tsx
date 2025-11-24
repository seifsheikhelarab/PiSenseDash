import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useQuery } from "@tanstack/react-query";
import type { SensorReading } from "@shared/schema";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from "recharts";
import { Clock, TrendingUp } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";

type TimeRange = "1h" | "6h" | "24h" | "7d";

const TIME_RANGES: { value: TimeRange; label: string; hours: number }[] = [
  { value: "1h", label: "1 Hour", hours: 1 },
  { value: "6h", label: "6 Hours", hours: 6 },
  { value: "24h", label: "24 Hours", hours: 24 },
  { value: "7d", label: "7 Days", hours: 168 },
];

export function HistoricalChart() {
  const [timeRange, setTimeRange] = useState<TimeRange>("1h");

  const { data: readings, isLoading } = useQuery<SensorReading[]>({
    queryKey: ["/api/sensor-readings", timeRange],
    queryFn: async () => {
      const hours = TIME_RANGES.find((r) => r.value === timeRange)?.hours || 1;
      const endTime = new Date();
      const startTime = new Date(endTime.getTime() - hours * 60 * 60 * 1000);

      const params = new URLSearchParams({
        startTime: startTime.toISOString(),
        endTime: endTime.toISOString(),
        limit: "500",
      });

      const res = await fetch(`/api/sensor-readings?${params}`);
      if (!res.ok) throw new Error("Failed to fetch readings");
      return res.json();
    },
    refetchInterval: 10000, // Refresh every 10 seconds
  });

  const chartData = readings
    ?.slice()
    .reverse()
    .map((reading) => ({
      time: new Date(reading.timestamp).toLocaleTimeString(),
      speed: reading.speed,
      distance: reading.distance,
    })) || [];

  return (
    <Card className="p-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
        <div className="flex items-center gap-2">
          <TrendingUp className="h-5 w-5 text-primary" />
          <h2 className="text-xl font-semibold">Historical Data</h2>
        </div>

        <div className="flex items-center gap-2">
          <Clock className="h-4 w-4 text-muted-foreground" />
          <div className="flex gap-2">
            {TIME_RANGES.map((range) => (
              <Button
                key={range.value}
                variant={timeRange === range.value ? "default" : "outline"}
                size="sm"
                onClick={() => setTimeRange(range.value)}
                data-testid={`button-timerange-${range.value}`}
              >
                {range.label}
              </Button>
            ))}
          </div>
        </div>
      </div>

      {isLoading ? (
        <Skeleton className="w-full h-[300px]" />
      ) : chartData.length === 0 ? (
        <div className="flex flex-col items-center justify-center h-[300px] text-muted-foreground">
          <TrendingUp className="h-12 w-12 mb-4 opacity-50" />
          <p>No historical data available</p>
          <p className="text-sm">Data will appear once sensor readings are logged</p>
        </div>
      ) : (
        <ResponsiveContainer width="100%" height={300}>
          <LineChart data={chartData}>
            <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
            <XAxis
              dataKey="time"
              className="text-xs"
              tick={{ fill: "hsl(var(--muted-foreground))" }}
            />
            <YAxis
              yAxisId="speed"
              className="text-xs"
              tick={{ fill: "hsl(var(--muted-foreground))" }}
              label={{ value: "Speed (km/h)", angle: -90, position: "insideLeft" }}
            />
            <YAxis
              yAxisId="distance"
              orientation="right"
              className="text-xs"
              tick={{ fill: "hsl(var(--muted-foreground))" }}
              label={{ value: "Distance (m)", angle: 90, position: "insideRight" }}
            />
            <Tooltip
              contentStyle={{
                backgroundColor: "hsl(var(--popover))",
                border: "1px solid hsl(var(--border))",
                borderRadius: "var(--radius)",
              }}
              labelStyle={{ color: "hsl(var(--popover-foreground))" }}
            />
            <Legend />
            <Line
              yAxisId="speed"
              type="monotone"
              dataKey="speed"
              stroke="hsl(var(--chart-1))"
              strokeWidth={2}
              dot={false}
              name="Speed (km/h)"
            />
            <Line
              yAxisId="distance"
              type="monotone"
              dataKey="distance"
              stroke="hsl(var(--chart-2))"
              strokeWidth={2}
              dot={false}
              name="Distance (m)"
            />
          </LineChart>
        </ResponsiveContainer>
      )}
    </Card>
  );
}
