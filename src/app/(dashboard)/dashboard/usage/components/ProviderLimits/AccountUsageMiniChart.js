"use client";

import PropTypes from "prop-types";
import {
  BarChart,
  Bar,
  XAxis,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

const fmtTokens = (n) => {
  if (n >= 1000000) return `${(n / 1000000).toFixed(1)}M`;
  if (n >= 1000) return `${(n / 1000).toFixed(1)}K`;
  return String(n || 0);
};

const COLORS = ["#6366f1", "#10b981", "#f59e0b", "#ef4444", "#8b5cf6", "#06b6d4", "#f97316", "#84cc16"];

const fmtCost = (n) => n > 0 && n < 0.0001 ? "<$0.0001" : `$${(n || 0).toFixed(4)}`;

// ponytail: keep the existing per-account palette and chart layout. Share
// a model palette across tiles if cross-account color matching is needed.
export default function AccountUsageMiniChart({ data, metric }) {
  const showCost = metric === "cost";
  const models = data?.models || [];
  const series = showCost ? data?.costData : data?.data;
  const format = showCost ? fmtCost : fmtTokens;
  const metricLabel = showCost ? "estimated cost (USD)" : "tokens";

  if (!series?.some((day) => models.some((model) => day[model] > 0))) {
    const hasTokens = data?.data?.some((day) => models.some((model) => day[model] > 0));
    return (
      <p className="mt-2 border-t border-black/5 pt-2 text-[10px] text-text-muted dark:border-white/5">
        {showCost && hasTokens ? "No nonzero cost estimates in the last 7 days" : "No usage in the last 7 days"}
      </p>
    );
  }

  return (
    <div className="mt-2 min-w-0 border-t border-black/5 pt-2 dark:border-white/5">
      <p className="mb-1 text-[10px] font-medium text-text-muted">
        Last 7 days · {metricLabel} by model
      </p>
      <ResponsiveContainer width="100%" height={64}>
        <BarChart
          data={series}
          margin={{ top: 2, right: 0, left: 0, bottom: 0 }}
          barCategoryGap="20%"
        >
          <XAxis
            dataKey="label"
            tick={{ fontSize: 9, fill: "currentColor", fillOpacity: 0.5 }}
            tickLine={false}
            axisLine={false}
            interval="preserveStartEnd"
          />
          <Tooltip
            cursor={{ fill: "currentColor", fillOpacity: 0.06 }}
            content={({ active, payload, label }) => {
              if (!active || !payload?.length) return null;
              const rows = payload
                .filter((p) => (p.value || 0) > 0)
                .sort((a, b) => b.value - a.value);
              if (!rows.length) return null;
              const total = rows.reduce((s, p) => s + p.value, 0);
              return (
                <div
                  className="max-w-[220px] rounded-md border border-border bg-bg px-2 py-1 text-[11px] shadow-md"
                  style={{ color: "var(--color-text-main)" }}
                >
                  <div className="mb-0.5 font-medium">{label}</div>
                  {rows.map((p) => (
                    <div key={p.name} className="flex items-center gap-1.5">
                      <span
                        aria-hidden="true"
                        className="inline-block h-2 w-2 shrink-0 rounded-sm"
                        style={{ backgroundColor: p.color || p.fill }}
                      />
                      <span className="truncate">{p.name}</span>
                      <span className="ml-auto font-mono tabular-nums">
                        {format(p.value)}
                      </span>
                    </div>
                  ))}
                  <div className="mt-0.5 flex border-t border-black/10 pt-0.5 dark:border-white/10">
                    <span className="text-text-muted">Total</span>
                    <span className="ml-auto font-mono tabular-nums">
                      {format(total)}
                    </span>
                  </div>
                </div>
              );
            }}
          />
          {models.map((m, i) => (
            <Bar
              key={m}
              name={m}
              dataKey={(day) => day[m] || 0}
              stackId="a"
              fill={COLORS[i % COLORS.length]}
              radius={i === models.length - 1 ? [4, 4, 0, 0] : 0}
              isAnimationActive={false}
            />
          ))}
        </BarChart>
      </ResponsiveContainer>
      <details className="text-[10px] text-text-muted">
        <summary className="cursor-pointer">Daily breakdown</summary>
        <table className="w-full text-left tabular-nums">
          <caption className="sr-only">Last 7 days · {metricLabel} by model</caption>
          <thead><tr><th scope="col">Day</th><th scope="col">Model</th><th scope="col" className="text-right">{metricLabel}</th></tr></thead>
          <tbody>
            {series.flatMap((day) => models.filter((model) => day[model] > 0).map((model) => (
              <tr key={`${day.label}:${model}`}>
                <td>{day.label}</td><td className="break-all">{model}</td><td className="text-right">{format(day[model])}</td>
              </tr>
            )))}
          </tbody>
        </table>
      </details>
    </div>
  );
}

AccountUsageMiniChart.propTypes = {
  data: PropTypes.shape({
    models: PropTypes.arrayOf(PropTypes.string),
    data: PropTypes.arrayOf(PropTypes.object),
    costData: PropTypes.arrayOf(PropTypes.object),
  }),
  metric: PropTypes.oneOf(["tokens", "cost"]),
};
