import { useEffect, useState } from "react";

import { weatherApi } from "../api/client";
import { formatDateTime } from "../utils/formatters";

function History() {
  const [queries, setQueries] = useState([]);
  const [selectedDetail, setSelectedDetail] = useState(null);
  const [editingId, setEditingId] = useState(null);
  const [draftLabel, setDraftLabel] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const loadQueries = async () => {
    setLoading(true);
    setError("");
    try {
      const response = await weatherApi.listQueries();
      setQueries(response.data);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadQueries();
  }, []);

  const handleView = async (queryId) => {
    setError("");
    setMessage("");
    try {
      const response = await weatherApi.getQueryDetail(queryId);
      setSelectedDetail(response.data);
    } catch (requestError) {
      setError(requestError.message);
    }
  };

  const handleEditStart = (query) => {
    setEditingId(query.id);
    setDraftLabel(query.label || query.city || "");
  };

  const handleSave = async (queryId) => {
    setError("");
    setMessage("");
    try {
      await weatherApi.updateQuery(queryId, { label: draftLabel });
      setMessage("Query label updated successfully.");
      setEditingId(null);
      await loadQueries();
      if (selectedDetail?.query?.id === queryId) {
        await handleView(queryId);
      }
    } catch (requestError) {
      setError(requestError.message);
    }
  };

  const handleDelete = async (queryId) => {
    const confirmed = window.confirm(
      "Delete this saved weather query and all related records?"
    );
    if (!confirmed) {
      return;
    }

    setError("");
    setMessage("");
    try {
      await weatherApi.deleteQuery(queryId);
      setMessage("Query deleted successfully.");
      if (selectedDetail?.query?.id === queryId) {
        setSelectedDetail(null);
      }
      await loadQueries();
    } catch (requestError) {
      setError(requestError.message);
    }
  };

  return (
    <div className="grid gap-6 xl:grid-cols-[1.1fr_0.9fr]">
      <section className="rounded-3xl border border-white/70 bg-white/85 p-6 shadow-panel">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl font-semibold text-slate-900">Saved Query History</h2>
            <p className="mt-1 text-sm text-slate-600">
              Read, update, delete, and inspect every stored weather query.
            </p>
          </div>
        </div>

        {message ? (
          <p className="mt-4 rounded-2xl bg-emerald-50 px-4 py-3 text-sm text-emerald-700">
            {message}
          </p>
        ) : null}

        {error ? (
          <p className="mt-4 rounded-2xl bg-rose-50 px-4 py-3 text-sm text-rose-700">
            {error}
          </p>
        ) : null}

        <div className="mt-5 overflow-x-auto">
          <table className="min-w-full text-left text-sm">
            <thead className="text-slate-500">
              <tr>
                <th className="px-4 py-3 font-medium">Label</th>
                <th className="px-4 py-3 font-medium">Type</th>
                <th className="px-4 py-3 font-medium">Queried</th>
                <th className="px-4 py-3 font-medium">Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td className="px-4 py-6 text-slate-500" colSpan="4">
                    Loading saved queries...
                  </td>
                </tr>
              ) : (
                queries.map((query) => (
                  <tr key={query.id} className="border-t border-slate-100">
                    <td className="px-4 py-3">
                      {editingId === query.id ? (
                        <input
                          value={draftLabel}
                          onChange={(event) => setDraftLabel(event.target.value)}
                          className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 outline-none focus:border-ocean focus:bg-white"
                        />
                      ) : (
                        <span className="font-medium text-slate-900">
                          {query.label || query.city || `Query ${query.id}`}
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3 capitalize">{query.query_type}</td>
                    <td className="px-4 py-3 text-slate-600">
                      {formatDateTime(query.queried_at)}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex flex-wrap gap-2">
                        <button
                          type="button"
                          onClick={() => handleView(query.id)}
                          className="rounded-full bg-slate-100 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-200"
                        >
                          View
                        </button>
                        {editingId === query.id ? (
                          <button
                            type="button"
                            onClick={() => handleSave(query.id)}
                            className="rounded-full bg-ocean px-3 py-2 text-xs font-semibold text-white hover:bg-teal-700"
                          >
                            Save
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => handleEditStart(query)}
                            className="rounded-full bg-amber-100 px-3 py-2 text-xs font-semibold text-amber-700 hover:bg-amber-200"
                          >
                            Edit
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => handleDelete(query.id)}
                          className="rounded-full bg-rose-100 px-3 py-2 text-xs font-semibold text-rose-700 hover:bg-rose-200"
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>

      <section className="rounded-3xl border border-white/70 bg-white/85 p-6 shadow-panel">
        <h3 className="text-lg font-semibold text-slate-900">Query Details</h3>
        {!selectedDetail ? (
          <p className="mt-4 text-sm text-slate-600">
            Select a saved query to inspect stored records and coordinates.
          </p>
        ) : (
          <div className="mt-4 grid gap-4 text-sm text-slate-700">
            <div className="rounded-2xl bg-slate-50 p-4">
              <p className="text-xs uppercase tracking-[0.2em] text-slate-500">
                Label
              </p>
              <p className="mt-1 font-semibold text-slate-900">
                {selectedDetail.query.label}
              </p>
            </div>
            <div className="rounded-2xl bg-slate-50 p-4">
              <p className="text-xs uppercase tracking-[0.2em] text-slate-500">
                City
              </p>
              <p className="mt-1">{selectedDetail.query.city || "Coordinate search"}</p>
            </div>
            <div className="rounded-2xl bg-slate-50 p-4">
              <p className="text-xs uppercase tracking-[0.2em] text-slate-500">
                Coordinates
              </p>
              <p className="mt-1">
                {selectedDetail.query.latitude}, {selectedDetail.query.longitude}
              </p>
            </div>
            <div className="rounded-2xl bg-slate-50 p-4">
              <p className="text-xs uppercase tracking-[0.2em] text-slate-500">
                Stored Records
              </p>
              <p className="mt-1">{selectedDetail.weather_records.length}</p>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}

export default History;
