function ExportButtons({
  exporting,
  onCsvExport,
  onJsonExport,
  exportMessage,
  exportType,
}) {
  return (
    <section className="rounded-3xl border border-white/70 bg-white/85 p-5 shadow-panel">
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h3 className="text-lg font-semibold text-slate-900">Exports</h3>
          <p className="mt-1 text-sm text-slate-600">
            Create CSV or JSON exports from the selected weather query.
          </p>
        </div>

        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={onCsvExport}
            disabled={exporting}
            className="rounded-full bg-ocean px-5 py-3 text-sm font-semibold text-white transition hover:bg-teal-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {exporting && exportType === "csv" ? "Downloading..." : "Export CSV"}
          </button>
          <button
            type="button"
            onClick={onJsonExport}
            disabled={exporting}
            className="rounded-full bg-slate-900 px-5 py-3 text-sm font-semibold text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {exporting && exportType === "json" ? "Downloading..." : "Export JSON"}
          </button>
        </div>
      </div>

      {exportMessage ? (
        <p className="mt-4 rounded-2xl bg-slate-50 px-4 py-3 text-sm text-slate-700">
          {exportMessage}
        </p>
      ) : null}
    </section>
  );
}

export default ExportButtons;
