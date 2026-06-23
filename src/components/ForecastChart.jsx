import Plot from "react-plotly.js";

import { formatDateTime } from "../utils/formatters";

function ForecastChart({ results }) {
  if (!results?.length) {
    return (
      <section className="rounded-3xl border border-dashed border-slate-300 bg-white/70 p-6 text-slate-500">
        Run a forecast from the Forecast page to see projected temperature bands.
      </section>
    );
  }

  const x = results.map((item) => formatDateTime(item.forecast_time));
  const y = results.map((item) => item.predicted_temperature);
  const lower = results.map((item) => item.lower_bound);
  const upper = results.map((item) => item.upper_bound);
  const anomalies = results.map((item) => item.anomaly_score);

  return (
    <section className="rounded-3xl border border-white/70 bg-white/85 p-4 shadow-panel">
      <h3 className="mb-3 text-lg font-semibold text-slate-900">
        Forecast Temperature Range
      </h3>
      <Plot
        data={[
          {
            x,
            y: lower,
            type: "scatter",
            mode: "lines",
            name: "Lower Bound",
            line: { color: "#94a3b8", dash: "dot" },
          },
          {
            x,
            y: upper,
            type: "scatter",
            mode: "lines",
            name: "Upper Bound",
            line: { color: "#38bdf8", dash: "dot" },
          },
          {
            x,
            y,
            type: "scatter",
            mode: "lines+markers",
            name: "Predicted Temp",
            line: { color: "#0f766e", width: 3 },
            marker: {
              size: 8,
              color: anomalies.map((score) =>
                score && score > 1 ? "#ef4444" : "#0f766e"
              ),
            },
          },
        ]}
        layout={{
          autosize: true,
          margin: { l: 40, r: 20, t: 20, b: 60 },
          paper_bgcolor: "rgba(0,0,0,0)",
          plot_bgcolor: "rgba(0,0,0,0)",
          xaxis: { title: "Forecast Time" },
          yaxis: { title: "Temperature (°C)" },
          legend: { orientation: "h", y: 1.15 },
        }}
        style={{ width: "100%", height: "360px" }}
        config={{ responsive: true, displaylogo: false }}
      />
    </section>
  );
}

export default ForecastChart;
