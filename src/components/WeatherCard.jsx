import { formatDateTime, formatNumber } from "../utils/formatters";

function Metric({ label, value, unit = "" }) {
  return (
    <div className="rounded-2xl bg-slate-50 p-4">
      <p className="text-xs uppercase tracking-[0.2em] text-slate-500">{label}</p>
      <p className="mt-2 text-2xl font-semibold text-slate-900">
        {formatNumber(value)}
        {unit}
      </p>
    </div>
  );
}

function WeatherCard({ detail }) {
  if (!detail) {
    return (
      <section className="rounded-3xl border border-dashed border-slate-300 bg-white/70 p-6 text-slate-500">
        Search for a city or coordinates to load the latest weather snapshot.
      </section>
    );
  }

  const currentRecord =
    detail.weather_records.find((record) => record.data_type === "current") ||
    detail.weather_records[0];

  return (
    <section className="rounded-3xl border border-white/70 bg-white/85 p-6 shadow-panel backdrop-blur">
      <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
        <div>
          <p className="text-sm uppercase tracking-[0.3em] text-ocean">
            Saved Query
          </p>
          <h2 className="mt-2 text-3xl font-bold text-slate-900">
            {detail.query.label || detail.query.city || "Weather Query"}
          </h2>
          <p className="mt-2 text-sm text-slate-600">
            {detail.query.city || "Coordinate lookup"} ·{" "}
            {formatDateTime(detail.query.queried_at)}
          </p>
        </div>

        <div className="rounded-2xl bg-gradient-to-br from-sky-100 to-cyan-50 px-4 py-3 text-sm text-slate-700">
          <p className="font-semibold text-slate-900">
            {currentRecord?.weather_main || "Current conditions"}
          </p>
          <p className="mt-1">{currentRecord?.weather_description || "Live API data"}</p>
        </div>
      </div>

      <div className="mt-6 grid gap-4 md:grid-cols-2 xl:grid-cols-5">
        <Metric label="Temperature" value={currentRecord?.temperature} unit="°C" />
        <Metric label="Feels Like" value={currentRecord?.feels_like} unit="°C" />
        <Metric label="Humidity" value={currentRecord?.humidity} unit="%" />
        <Metric label="Wind Speed" value={currentRecord?.wind_speed} unit=" m/s" />
        <Metric label="Rainfall" value={currentRecord?.rainfall} unit=" mm" />
      </div>
    </section>
  );
}

export default WeatherCard;
