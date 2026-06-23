function SearchBar({
  title,
  fields,
  values,
  onChange,
  onSubmit,
  submitLabel,
  loading,
}) {
  return (
    <section className="rounded-3xl border border-white/60 bg-white/80 p-5 shadow-panel backdrop-blur">
      <h2 className="text-lg font-semibold text-slate-900">{title}</h2>
      <form className="mt-4 grid gap-4" onSubmit={onSubmit}>
        <div className="grid gap-4 md:grid-cols-2">
          {fields.map((field) => (
            <label key={field.name} className="grid gap-2 text-sm text-slate-700">
              <span className="font-medium">{field.label}</span>
              <input
                type={field.type || "text"}
                name={field.name}
                value={values[field.name] ?? ""}
                onChange={onChange}
                placeholder={field.placeholder}
                step={field.step}
                className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 outline-none transition focus:border-ocean focus:bg-white"
              />
            </label>
          ))}
        </div>
        <button
          type="submit"
          disabled={loading}
          className="inline-flex w-fit items-center rounded-full bg-ink px-5 py-3 text-sm font-semibold text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {loading ? "Working..." : submitLabel}
        </button>
      </form>
    </section>
  );
}

export default SearchBar;
