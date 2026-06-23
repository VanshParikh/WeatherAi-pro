function MapView({ query }) {
  const latitude = query?.latitude;
  const longitude = query?.longitude;

  if (latitude === null || latitude === undefined || longitude === null || longitude === undefined) {
    return (
      <section className="rounded-3xl border border-dashed border-slate-300 bg-white/70 p-6 text-slate-500">
        A saved query with coordinates is needed before the map can render.
      </section>
    );
  }

  const src = `https://maps.google.com/maps?q=${latitude},${longitude}&z=10&output=embed`;

  return (
    <section className="overflow-hidden rounded-3xl border border-white/70 bg-white/85 shadow-panel">
      <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
        <div>
          <h3 className="text-lg font-semibold text-slate-900">Google Maps View</h3>
          <p className="text-sm text-slate-600">
            {latitude.toFixed(4)}, {longitude.toFixed(4)}
          </p>
        </div>
        <a
          href={`https://www.google.com/maps/search/?api=1&query=${latitude},${longitude}`}
          target="_blank"
          rel="noreferrer"
          className="rounded-full bg-slate-100 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-200"
        >
          Open in Google Maps
        </a>
      </div>
      <iframe
        title="Query location map"
        src={src}
        className="h-[360px] w-full"
        loading="lazy"
        referrerPolicy="no-referrer-when-downgrade"
      />
    </section>
  );
}

export default MapView;
