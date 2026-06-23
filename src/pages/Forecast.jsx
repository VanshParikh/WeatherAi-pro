import { useEffect, useState } from "react";

import { forecastApi, weatherApi } from "../api/client";
import ForecastChart from "../components/ForecastChart";
import { formatDateTime, formatNumber } from "../utils/formatters";

function Forecast() {
  const [queries, setQueries] = useState([]);
  const [selectedQueryId, setSelectedQueryId] = useState("");
  const [forecastData, setForecastData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [queriesLoading, setQueriesLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadQueries = async () => {
      try {
        const response = await weatherApi.listQueries();
        setQueries(response.data);
        if (response.data.length) {
          setSelectedQueryId(String(response.data[0].id));
        }
      } catch (requestError) {
        setError(requestError.message);
      } finally {
        setQueriesLoading(false);
      }
    };

    loadQueries();
  }, []);

  const handleRunForecast = async () => {
    if (!selectedQueryId) {
      setError("Please select a query first.");
      return;
    }

    setLoading(true);
    setError("");
    try {
      const response = await forecastApi.runForecast(selectedQueryId);
      setForecastData(response.data);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="grid gap-6">
      <section className="rounded-3xl border border-white/70 bg-white/85 p-6 shadow-panel">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <h2 className="text-xl font-semibold text-slate-900">
              Forecast Generation
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              Trigger backend forecast generation for a saved weather query.
            </p>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row">
            <select
              value={selectedQueryId}
              onChange={(event) => setSelectedQueryId(event.target.value)}
              className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none focus:border-ocean focus:bg-white"
              disabled={queriesLoading || !queries.length}
            >
              <option value="">Select a saved query</option>
              {queries.map((query) => (
                <option key={query.id} value={query.id}>
                  {query.label || query.city || `Query ${query.id}`}
                </option>
              ))}
            </select>

            <button
              type="button"
              onClick={handleRunForecast}
              disabled={loading || !selectedQueryId}
              className="rounded-full bg-ocean px-5 py-3 text-sm font-semibold text-white transition hover:bg-teal-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? "Running..." : "Generate Forecast"}
            </button>
          </div>
        </div>
      </section>

      {error ? (
        <p className="rounded-2xl bg-rose-50 px-4 py-3 text-sm text-rose-700">
          {error}
        </p>
      ) : null}

      <ForecastChart results={forecastData?.forecast_results || []} />

      <section className="rounded-3xl border border-white/70 bg-white/85 p-6 shadow-panel">
        <h3 className="text-lg font-semibold text-slate-900">Forecast Results</h3>
        <div className="mt-4 overflow-x-auto">
          <table className="min-w-full text-left text-sm">
            <thead className="text-slate-500">
              <tr>
                <th className="px-4 py-3 font-medium">Forecast Time</th>
                <th className="px-4 py-3 font-medium">Model</th>
                <th className="px-4 py-3 font-medium">Temperature</th>
                <th className="px-4 py-3 font-medium">Humidity</th>
                <th className="px-4 py-3 font-medium">Rainfall</th>
                <th className="px-4 py-3 font-medium">Anomaly</th>
              </tr>
            </thead>
            <tbody>
              {(forecastData?.forecast_results || []).map((result) => {
                const anomaly = result.anomaly_score && result.anomaly_score > 1;
                return (
                  <tr key={result.id} className="border-t border-slate-100">
                    <td className="px-4 py-3">{formatDateTime(result.forecast_time)}</td>
                    <td className="px-4 py-3">{result.model_type}</td>
                    <td className="px-4 py-3">
                      {formatNumber(result.predicted_temperature)}°C
                    </td>
                    <td className="px-4 py-3">
                      {formatNumber(result.predicted_humidity)}%
                    </td>
                    <td className="px-4 py-3">
                      {formatNumber(result.predicted_rainfall)} mm
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={[
                          "inline-flex rounded-full px-3 py-1 text-xs font-semibold",
                          anomaly
                            ? "bg-rose-100 text-rose-700"
                            : "bg-emerald-100 text-emerald-700",
                        ].join(" ")}
                      >
                        {anomaly ? "High" : "Normal"}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}

export default Forecast;
