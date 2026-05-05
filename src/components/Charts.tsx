"use client";

import { useEffect, useMemo, useState } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import { trackEvent } from "@/lib/analytics";
import type { Measurement } from "@/types/measurement";
import type { MonitoringStation } from "@/types/station";

const COLORS = ["#00C49F", "#FFBB28", "#FF8042", "#8884d8"];
const POLLUTANT_OPTIONS = ["pm25", "pm10", "no2", "so2"] as const;

const UI_TEXT = {
  exportCsv: "\u0415\u043a\u0441\u043f\u043e\u0440\u0442 CSV",
  exportJson:
    "\u0415\u043a\u0441\u043f\u043e\u0440\u0442 JSON",
  filterLabel:
    "\u0424\u0456\u043b\u044c\u0442\u0440 \u043f\u043e\u043a\u0430\u0437\u043d\u0438\u043a\u0430:",
  trendHeading:
    "\u0417\u043c\u0456\u043d\u0430 \u043f\u043e\u043a\u0430\u0437\u043d\u0438\u043a\u0456\u0432 \u0443 \u0447\u0430\u0441\u0456",
  stationsHeading:
    "\u041f\u043e\u0440\u0456\u0432\u043d\u044f\u043d\u043d\u044f \u0441\u0442\u0430\u043d\u0446\u0456\u0439",
  pollutionHeading:
    "\u0421\u0442\u0440\u0443\u043a\u0442\u0443\u0440\u0430 \u0437\u0430\u0431\u0440\u0443\u0434\u043d\u0435\u043d\u043d\u044f",
};

type PollutantKey = (typeof POLLUTANT_OPTIONS)[number];

interface ChartsProps {
  measurements: Measurement[];
  stations: MonitoringStation[];
}

function downloadFile(filename: string, content: string, type: string) {
  const blob = new Blob([content], { type });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");

  link.href = url;
  link.download = filename;
  link.click();

  URL.revokeObjectURL(url);
}

export default function Charts({
  measurements,
  stations,
}: ChartsProps) {
  const [selectedPollutant, setSelectedPollutant] =
    useState<PollutantKey>("pm25");

  useEffect(() => {
    trackEvent("chart_view", {
      chart_name: "dashboard_overview",
      data_points: measurements.length,
      stations_count: stations.length,
    });
  }, [measurements.length, stations.length]);

  const lineData = useMemo(
    () =>
      measurements.slice(0, 20).map((measurement) => ({
        time: new Date(measurement.timestamp).toLocaleTimeString(),
        value: measurement.indicators[selectedPollutant],
      })),
    [measurements, selectedPollutant]
  );

  const barData = useMemo(
    () =>
      stations.map((station) => {
        const stationMeasurements = measurements.filter(
          (measurement) => measurement.stationId === station.id
        );

        const average =
          stationMeasurements.length > 0
            ? stationMeasurements.reduce(
                (sum: number, measurement) =>
                  sum +
                  measurement.indicators[selectedPollutant],
                0
              ) / stationMeasurements.length
            : 0;

        return {
          name: station.name,
          value: Number(average.toFixed(1)),
        };
      }),
    [measurements, selectedPollutant, stations]
  );

  const pollutionTotals = useMemo(
    () =>
      measurements.reduce(
        (acc: Record<PollutantKey, number>, measurement) => {
          POLLUTANT_OPTIONS.forEach((pollutant) => {
            acc[pollutant] += measurement.indicators[pollutant];
          });

          return acc;
        },
        {
          pm25: 0,
          pm10: 0,
          no2: 0,
          so2: 0,
        }
      ),
    [measurements]
  );

  const pieData = useMemo(
    () =>
      Object.entries(pollutionTotals).map(([key, value]) => ({
        name: key.toUpperCase(),
        value,
      })),
    [pollutionTotals]
  );

  const exportData = (format: "csv" | "json") => {
    const payload = measurements.map((measurement) => ({
      stationId: measurement.stationId,
      timestamp: measurement.timestamp,
      pollutant: selectedPollutant,
      value: measurement.indicators[selectedPollutant],
    }));

    if (format === "json") {
      downloadFile(
        `measurements-${selectedPollutant}.json`,
        JSON.stringify(payload, null, 2),
        "application/json"
      );
    } else {
      const csvContent = [
        "stationId,timestamp,pollutant,value",
        ...payload.map(
          (entry) =>
            `${entry.stationId},${entry.timestamp},${entry.pollutant},${entry.value}`
        ),
      ].join("\n");

      downloadFile(
        `measurements-${selectedPollutant}.csv`,
        csvContent,
        "text/csv;charset=utf-8"
      );
    }

    trackEvent("data_export", {
      format,
      pollutant: selectedPollutant,
      records_count: payload.length,
    });
  };

  return (
    <div style={{ marginTop: 40 }}>
      <div
        style={{
          display: "flex",
          gap: 12,
          alignItems: "center",
          flexWrap: "wrap",
          marginBottom: 20,
        }}
      >
        <label>
          {UI_TEXT.filterLabel}{" "}
          <select
            value={selectedPollutant}
            onChange={(event) => {
              const pollutant = event.target
                .value as PollutantKey;

              setSelectedPollutant(pollutant);
              trackEvent("chart_filter_applied", {
                filter_name: "pollutant",
                filter_value: pollutant,
              });
            }}
          >
            {POLLUTANT_OPTIONS.map((pollutant) => (
              <option key={pollutant} value={pollutant}>
                {pollutant.toUpperCase()}
              </option>
            ))}
          </select>
        </label>

        <button onClick={() => exportData("csv")}>
          {UI_TEXT.exportCsv}
        </button>

        <button onClick={() => exportData("json")}>
          {UI_TEXT.exportJson}
        </button>
      </div>

      <h2>{UI_TEXT.trendHeading}</h2>

      <ResponsiveContainer width="100%" height={300}>
        <LineChart data={lineData}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey="time" />
          <YAxis />
          <Tooltip />
          <Legend />
          <Line
            type="monotone"
            dataKey="value"
            name={selectedPollutant.toUpperCase()}
            stroke="#8884d8"
          />
        </LineChart>
      </ResponsiveContainer>

      <h2 style={{ marginTop: 40 }}>
        {UI_TEXT.stationsHeading}
      </h2>

      <ResponsiveContainer width="100%" height={300}>
        <BarChart data={barData}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey="name" />
          <YAxis />
          <Tooltip />
          <Legend />
          <Bar
            dataKey="value"
            name={selectedPollutant.toUpperCase()}
            fill="#8884d8"
          />
        </BarChart>
      </ResponsiveContainer>

      <h2 style={{ marginTop: 40 }}>
        {UI_TEXT.pollutionHeading}
      </h2>

      <ResponsiveContainer width="100%" height={300}>
        <PieChart>
          <Pie
            data={pieData}
            dataKey="value"
            nameKey="name"
            outerRadius={120}
            label
          >
            {pieData.map((entry, index: number) => (
              <Cell
                key={entry.name}
                fill={COLORS[index % COLORS.length]}
              />
            ))}
          </Pie>
          <Tooltip />
          <Legend />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
}
