import { useEffect, useState } from "react";

import { exportApi, weatherApi } from "../api/client";
import ClimateChart from "../components/ClimateChart";
import ExportButtons from "../components/ExportButtons";
import MapView from "../components/MapView";

function Analysis() {
  const [queries, setQueries] = useState([]);
  const [selectedQueryId, setSelectedQueryId] = useState("");
  const [detail, setDetail] = useState(null);
  const [loading, setLoading] = useState(true);
  const [exporting, setExporting] = useState(false);
  const [exportType, setExportType] = useState("");
  const [exportMessage, setExportMessage] = useState("");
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
        setLoading(false);
      }
    };

    loadQueries();
  }, []);

  useEffect(() => {
    const loadDetail = async () => {
      if (!selectedQueryId) {
        setDetail(null);
        setLoading(false);
        return;
      }

      setLoading(true);
      setError("");
      try {
        const response = await weatherApi.getQueryDetail(selectedQueryId);
        setDetail(response.data);
      } catch (requestError) {
        setError(requestError.message);
      } finally {
        setLoading(false);
      }
    };

    loadDetail();
  }, [selectedQueryId]);

  const handleExport = async (type) => {
    if (!selectedQueryId) {
      setError("Select a weather query before exporting.");
      return;
    }

    setExporting(true);
    setExportType(type);
    setExportMessage("");
    setError("");
    try {
      const response =
        type === "csv"
          ? await exportApi.exportCsv(selectedQueryId)
          : await exportApi.exportJson(selectedQueryId);

      const contentDisposition = response.headers["content-disposition"] || "";
      const match = contentDisposition.match(/filename="?([^"]+)"?/i);
      const filename = match?.[1] || `weather_query_${selectedQueryId}.${type}`;

      const blob = new Blob([response.data], {
        type:
          response.headers["content-type"] ||
          (type === "csv" ? "text/csv" : "application/json"),
      });

      const downloadUrl = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = downloadUrl;
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(downloadUrl);

      setExportMessage(`${type.toUpperCase()} download started: ${filename}`);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setExporting(false);
      setExportType("");
    }
  };

  return (
    <div className="grid gap-6">
      <section className="rounded-3xl border border-white/70 bg-white/85 p-6 shadow-panel">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h2 className="text-xl font-semibold text-slate-900">Climate Analysis</h2>
            <p className="mt-1 text-sm text-slate-600">
              Explore stored temperature, humidity, and rainfall patterns for a saved query.
            </p>
          </div>
          <select
            value={selectedQueryId}
            onChange={(event) => setSelectedQueryId(event.target.value)}
            className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none focus:border-ocean focus:bg-white"
          >
            <option value="">Select a saved query</option>
            {queries.map((query) => (
              <option key={query.id} value={query.id}>
                {query.label || query.city || `Query ${query.id}`}
              </option>
            ))}
          </select>
        </div>
      </section>

      {error ? (
        <p className="rounded-2xl bg-rose-50 px-4 py-3 text-sm text-rose-700">
          {error}
        </p>
      ) : null}

      {loading ? (
        <section className="rounded-3xl border border-white/70 bg-white/85 p-6 shadow-panel text-slate-600">
          Loading analysis data...
        </section>
      ) : (
        <>
          <div className="grid gap-6 xl:grid-cols-2">
            <ClimateChart
              title="Temperature Trends"
              records={detail?.weather_records || []}
              metric="temperature"
              color="#0f766e"
              unit="Temperature (°C)"
            />
            <ClimateChart
              title="Humidity Trends"
              records={detail?.weather_records || []}
              metric="humidity"
              color="#0284c7"
              unit="Humidity (%)"
            />
          </div>

          <div className="grid gap-6 xl:grid-cols-[1fr_1fr]">
            <ClimateChart
              title="Rainfall Trends"
              records={detail?.weather_records || []}
              metric="rainfall"
              color="#f59e0b"
              unit="Rainfall (mm)"
            />
            <MapView query={detail?.query} />
          </div>
        </>
      )}

      <ExportButtons
        exporting={exporting}
        exportType={exportType}
        exportMessage={exportMessage}
        onCsvExport={() => handleExport("csv")}
        onJsonExport={() => handleExport("json")}
      />
    </div>
  );
}

export default Analysis;
