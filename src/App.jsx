import { NavLink, Route, Routes } from "react-router-dom";

import Analysis from "./pages/Analysis";
import Dashboard from "./pages/Dashboard";
import Forecast from "./pages/Forecast";
import History from "./pages/History";

const links = [
  { to: "/", label: "Dashboard" },
  { to: "/forecast", label: "Forecast" },
  { to: "/analysis", label: "Analysis" },
  { to: "/history", label: "History" },
];

function App() {
  return (
    <div className="min-h-screen bg-hero-mesh text-ink">
      <header className="border-b border-slate-200/70 bg-white/70 backdrop-blur">
        <div className="mx-auto flex max-w-7xl flex-col gap-5 px-6 py-6 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.3em] text-ocean">
              WeatherAI Pro
            </p>
            <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-900">
              Weather Intelligence MVP
            </h1>
            <p className="mt-2 max-w-2xl text-sm text-slate-600">
              FastAPI + React dashboard for live weather search, history,
              forecasting, and climate analysis.
            </p>
          </div>

          <nav className="flex flex-wrap gap-3">
            {links.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                end={link.to === "/"}
                className={({ isActive }) =>
                  [
                    "rounded-full px-4 py-2 text-sm font-medium transition",
                    isActive
                      ? "bg-ocean text-white shadow-panel"
                      : "bg-white text-slate-700 hover:bg-slate-100",
                  ].join(" ")
                }
              >
                {link.label}
              </NavLink>
            ))}
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-6 py-8">
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/forecast" element={<Forecast />} />
          <Route path="/analysis" element={<Analysis />} />
          <Route path="/history" element={<History />} />
        </Routes>
      </main>
    </div>
  );
}

export default App;
