"use client";

import { useEffect } from "react";
import {
  Chart as ChartJS,
  CategoryScale,
  type ChartOptions,
  Legend,
  LineElement,
  LinearScale,
  PointElement,
  Tooltip,
} from "chart.js";
import { Line } from "react-chartjs-2";

import { trackEvent } from "@/lib/analytics";
import type { Measurement } from "@/types/measurement";

ChartJS.register(
  LineElement,
  CategoryScale,
  LinearScale,
  PointElement,
  Tooltip,
  Legend
);

export default function StationChart({
  data,
}: {
  data: Measurement[];
}) {
  useEffect(() => {
    trackEvent("chart_view", {
      chart_name: "station_pm25",
      data_points: data.length,
    });
  }, [data.length]);

  const chartData = {
    labels: data.map((measurement) =>
      new Date(measurement.timestamp).toLocaleTimeString()
    ),
    datasets: [
      {
        label: "PM2.5",
        borderColor: "#38bdf8",
        data: data.map(
          (measurement) => measurement.indicators.pm25
        ),
        pointRadius: 0,
        tension: 0.3,
      },
    ],
  };

  const chartOptions: ChartOptions<"line"> = {
    animation: false,
    elements: {
      line: {
        borderWidth: 2,
      },
    },
    maintainAspectRatio: false,
    normalized: true,
    plugins: {
      legend: {
        display: false,
      },
    },
    responsive: true,
  };

  return (
    <div style={{ height: 320 }}>
      <Line data={chartData} options={chartOptions} />
    </div>
  );
}
