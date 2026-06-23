import Plot from "react-plotly.js";

import { formatDateTime } from "../utils/formatters";

function ClimateChart({ title, records, metric, color, unit }) {
  if (!records?.length) {
    return (
      <section className="rounded-3xl border border-dashed border-slate-300 bg-white/70 p-6 text-slate-500">
        No weather records are available for this chart yet.
      </section>
    );
  }

  const series = records
    .filter((record) => record[metric] !== null && record[metric] !== undefined)
    .sort((a, b) => new Date(a.record_time) - new Date(b.record_time));

  return (
    <section className="rounded-3xl border border-white/70 bg-white/85 p-4 shadow-panel">
      <h3 className="mb-3 text-lg font-semibold text-slate-900">{title}</h3>
      <Plot
        data={[
          {
            x: series.map((item) => formatDateTime(item.record_time)),
            y: series.map((item) => item[metric]),
            type: "scatter",
            mode: "lines+markers",
            line: { color, width: 3 },
            marker: { color, size: 7 },
            fill: "tozeroy",
            fillcolor: `${color}22`,
            name: title,
          },
        ]}
        layout={{
          autosize: true,
          margin: { l: 40, r: 20, t: 20, b: 50 },
          paper_bgcolor: "rgba(0,0,0,0)",
          plot_bgcolor: "rgba(0,0,0,0)",
          xaxis: { title: "Recorded Time" },
          yaxis: { title: unit },
          showlegend: false,
        }}
        style={{ width: "100%", height: "300px" }}
        config={{ responsive: true, displaylogo: false }}
      />
    </section>
  );
}

export default ClimateChart;
