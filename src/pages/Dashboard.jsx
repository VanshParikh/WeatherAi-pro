import { useState } from "react";

import MapView from "../components/MapView";
import SearchBar from "../components/SearchBar";
import WeatherCard from "../components/WeatherCard";
import { weatherApi } from "../api/client";

const initialCityForm = {
  city: "",
  label: "",
};

const initialCoordinatesForm = {
  latitude: "",
  longitude: "",
  label: "",
};

function Dashboard() {
  const [cityForm, setCityForm] = useState(initialCityForm);
  const [coordinatesForm, setCoordinatesForm] = useState(initialCoordinatesForm);
  const [weatherDetail, setWeatherDetail] = useState(null);
  const [loading, setLoading] = useState(false);
  const [locationLoading, setLocationLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const handleCityChange = (event) => {
    setCityForm((current) => ({
      ...current,
      [event.target.name]: event.target.value,
    }));
  };

  const handleCoordinatesChange = (event) => {
    setCoordinatesForm((current) => ({
      ...current,
      [event.target.name]: event.target.value,
    }));
  };

  const handleCitySearch = async (event) => {
    event.preventDefault();
    setLoading(true);
    setError("");
    setMessage("");
    try {
      const response = await weatherApi.searchByCity(cityForm);
      setWeatherDetail(response.data);
      setMessage("Weather query saved successfully.");
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setLoading(false);
    }
  };

  const handleCoordinatesSearch = async (event) => {
    event.preventDefault();
    setLoading(true);
    setError("");
    setMessage("");
    try {
      const response = await weatherApi.searchByCoordinates({
        latitude: Number(coordinatesForm.latitude),
        longitude: Number(coordinatesForm.longitude),
        label: coordinatesForm.label,
      });
      setWeatherDetail(response.data);
      setMessage("Coordinate-based weather query saved successfully.");
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setLoading(false);
    }
  };

  const handleCurrentLocation = async () => {
    if (!navigator.geolocation) {
      setError("Geolocation is not supported by this browser.");
      return;
    }

    setLocationLoading(true);
    setError("");
    setMessage("");

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        try {
          const response = await weatherApi.searchByCurrentLocation({
            latitude: position.coords.latitude,
            longitude: position.coords.longitude,
            label: "Current Location",
          });
          setWeatherDetail(response.data);
          setMessage("Current location weather saved successfully.");
        } catch (requestError) {
          setError(requestError.message);
        } finally {
          setLocationLoading(false);
        }
      },
      (geoError) => {
        setError(geoError.message || "Unable to retrieve your location.");
        setLocationLoading(false);
      }
    );
  };

  return (
    <div className="grid gap-6">
      <section className="grid gap-6 xl:grid-cols-[1.1fr_0.9fr]">
        <SearchBar
          title="Search by City"
          fields={[
            { name: "city", label: "City", placeholder: "e.g. London" },
            { name: "label", label: "Optional Label", placeholder: "Trip planning" },
          ]}
          values={cityForm}
          onChange={handleCityChange}
          onSubmit={handleCitySearch}
          submitLabel="Search City Weather"
          loading={loading}
        />

        <SearchBar
          title="Search by Coordinates"
          fields={[
            {
              name: "latitude",
              label: "Latitude",
              type: "number",
              step: "any",
              placeholder: "e.g. 28.6139",
            },
            {
              name: "longitude",
              label: "Longitude",
              type: "number",
              step: "any",
              placeholder: "e.g. 77.2090",
            },
            { name: "label", label: "Optional Label", placeholder: "Field survey" },
          ]}
          values={coordinatesForm}
          onChange={handleCoordinatesChange}
          onSubmit={handleCoordinatesSearch}
          submitLabel="Search Coordinate Weather"
          loading={loading}
        />
      </section>

      <section className="rounded-3xl border border-white/70 bg-white/85 p-6 shadow-panel">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <h2 className="text-xl font-semibold text-slate-900">
              Current Location Weather
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              Use browser geolocation to fetch and save the weather near you.
            </p>
          </div>
          <button
            type="button"
            onClick={handleCurrentLocation}
            disabled={locationLoading}
            className="rounded-full bg-sun px-5 py-3 text-sm font-semibold text-white transition hover:bg-amber-500 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {locationLoading ? "Locating..." : "Use Current Location"}
          </button>
        </div>
      </section>

      {message ? (
        <p className="rounded-2xl bg-emerald-50 px-4 py-3 text-sm text-emerald-700">
          {message}
        </p>
      ) : null}

      {error ? (
        <p className="rounded-2xl bg-rose-50 px-4 py-3 text-sm text-rose-700">
          {error}
        </p>
      ) : null}

      <WeatherCard detail={weatherDetail} />
      <MapView query={weatherDetail?.query} />
    </div>
  );
}

export default Dashboard;
