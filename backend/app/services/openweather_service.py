from datetime import datetime
from typing import Any

import httpx

from app.config import get_settings
from app.utils.error_handlers import ExternalAPIError


class OpenWeatherService:
    def __init__(self) -> None:
        self.settings = get_settings()

    async def _get(self, path: str, params: dict[str, Any]) -> dict[str, Any]:
        print("SERVICE KEY =", repr(self.settings.openweather_api_key))
        if not self.settings.openweather_api_key:
            raise ExternalAPIError("OpenWeatherMap API key is not configured.")

        request_params = {
            **params,
            "appid": self.settings.openweather_api_key,
            "units": "metric",
        }

        timeout = httpx.Timeout(self.settings.request_timeout_seconds)
        async with httpx.AsyncClient(
            base_url=self.settings.openweather_base_url, timeout=timeout
        ) as client:
            response = await client.get(path, params=request_params)

        if response.status_code >= 400:
            try:
                payload = response.json()
                message = payload.get("message", response.text)
            except Exception:
                message = response.text
            raise ExternalAPIError(f"OpenWeatherMap request failed: {message}")

        return response.json()

    async def get_current_weather_by_city(self, city: str) -> dict[str, Any]:
        return await self._get("/weather", {"q": city})

    async def get_current_weather_by_coordinates(
        self, latitude: float, longitude: float
    ) -> dict[str, Any]:
        return await self._get("/weather", {"lat": latitude, "lon": longitude})

    async def get_five_day_forecast_by_city(self, city: str) -> dict[str, Any]:
        return await self._get("/forecast", {"q": city})

    async def get_five_day_forecast_by_coordinates(
        self, latitude: float, longitude: float
    ) -> dict[str, Any]:
        return await self._get("/forecast", {"lat": latitude, "lon": longitude})

    @staticmethod
    def parse_weather_record(payload: dict[str, Any], data_type: str) -> dict[str, Any]:
        weather = payload.get("weather", [{}])[0]
        main = payload.get("main", {})
        rain = payload.get("rain", {})
        wind = payload.get("wind", {})

        return {
            "record_time": datetime.utcfromtimestamp(payload.get("dt", 0)),
            "data_type": data_type,
            "temperature": main.get("temp"),
            "feels_like": main.get("feels_like"),
            "humidity": main.get("humidity"),
            "pressure": main.get("pressure"),
            "wind_speed": wind.get("speed"),
            "rainfall": rain.get("3h", rain.get("1h", 0.0)) or 0.0,
            "weather_main": weather.get("main"),
            "weather_description": weather.get("description"),
            "air_quality_index": None,
            "raw_api_response": payload,
        }

    @staticmethod
    def parse_forecast_results(payload: dict[str, Any]) -> list[dict[str, Any]]:
        parsed_results: list[dict[str, Any]] = []
        for item in payload.get("list", []):
            main = item.get("main", {})
            rain = item.get("rain", {})
            temp = main.get("temp")
            parsed_results.append(
                {
                    "model_type": "openweather_5day",
                    "forecast_time": datetime.utcfromtimestamp(item.get("dt", 0)),
                    "predicted_temperature": temp,
                    "predicted_rainfall": rain.get("3h", rain.get("1h", 0.0)) or 0.0,
                    "predicted_humidity": main.get("humidity"),
                    "lower_bound": (temp - 2) if temp is not None else None,
                    "upper_bound": (temp + 2) if temp is not None else None,
                    "anomaly_score": None,
                    "feature_importance": None,
                    "source": "openweathermap",
                }
            )
        return parsed_results
