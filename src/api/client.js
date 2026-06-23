import axios from "axios";

const api = axios.create({
  baseURL: "http://127.0.0.1:8000/api",
  timeout: 20000,
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const detail =
      error.response?.data?.detail ||
      error.message ||
      "Request failed. Please try again.";
    return Promise.reject(new Error(detail));
  }
);

export const weatherApi = {
  searchByCity: (payload) => api.post("/weather/search/city", payload),
  searchByCoordinates: (payload) =>
    api.post("/weather/search/coordinates", payload),
  searchByCurrentLocation: (payload) =>
    api.post("/weather/search/current-location", payload),
  listQueries: () => api.get("/weather"),
  getQueryDetail: (queryId) => api.get(`/weather/${queryId}`),
  updateQuery: (queryId, payload) => api.put(`/weather/${queryId}`, payload),
  deleteQuery: (queryId) => api.delete(`/weather/${queryId}`),
};

export const forecastApi = {
  runForecast: (queryId) => api.post(`/forecast/${queryId}`),
  getForecast: (queryId) => api.get(`/forecast/${queryId}`),
};

export const exportApi = {
  exportCsv: (queryId) =>
    api.get(`/export/${queryId}/csv`, { responseType: "blob" }),
  exportJson: (queryId) =>
    api.get(`/export/${queryId}/json`, { responseType: "blob" }),
};

export default api;
